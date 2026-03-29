import connect from '@/utils/config/dbConnection'
import Order from '@/utils/models/Order'
import { Product } from '@/utils/models/Product'
import SellerOrder from '@/utils/models/SellerOrder'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
const OFFLINE_CHECKOUT_BYPASS = true

export async function POST(req) {
  try {
    console.log('Starting checkout process')
    await connect()
    console.log('Database connected')

    const body = await req.json()
    console.log('Received body:', body)

    const {
      name,
      email,
      city,
      postalCode,
      streetAddress, // Ensure this matches the field name in the frontend
      // country,
      cartItems,
      user,
    } = body

    const requiredFields = [
      { key: 'name', value: name },
      { key: 'email', value: email },
      { key: 'city', value: city },
      { key: 'postalCode', value: postalCode },
      { key: 'streetAddress', value: streetAddress },
      // { key: 'country', value: country },
    ]

    const missingField = requiredFields.find((field) => !field.value?.trim())

    if (missingField) {
      return NextResponse.json(
        { error: `Missing required field: ${missingField.key}` },
        { status: 400 },
      )
    }

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    }

    console.log('Cart items:', cartItems)

    const productIds = cartItems.map((item) => item.id)
    const uniqueIds = [...new Set(productIds)]
    console.log('Unique product IDs:', uniqueIds)

    let productsInfos
    try {
      productsInfos = await Product.find({ _id: { $in: uniqueIds } })
      console.log('Found products:', productsInfos)
    } catch (error) {
      console.error('Error fetching products:', error)
      return NextResponse.json(
        { error: 'Error fetching products', details: error.message },
        { status: 500 },
      )
    }

    if (!productsInfos || productsInfos.length === 0) {
      return NextResponse.json({ error: 'No products found' }, { status: 400 })
    }

    let line_items = []
    let total = 0
    let orderCartProducts = []
    const productsById = new Map(productsInfos.map((product) => [product._id.toString(), product]))

    for (const cartItem of cartItems) {
      console.log('Processing cart item:', cartItem)
      const productInfo = productsById.get(cartItem.id)

      if (productInfo) {
        console.log('Found product info:', productInfo)
        const quantity = cartItem.quantity || 0
        if (quantity > 0) {
          total += productInfo.price * quantity
          line_items.push({
            price_data: {
              currency: 'usd',
              product_data: {
                name: productInfo.name,
              },
              unit_amount: Math.round(productInfo.price * 100),
            },
            quantity: quantity,
          })
          orderCartProducts.push({
            product: productInfo._id,
            quantity: quantity,
            price: productInfo.price,
            seller: productInfo.seller,
            selectedColor: cartItem.selectedColor || productInfo.colorName || '',
            selectedSize: cartItem.selectedSize || '',
          })
        }
      } else {
        console.log('Product not found for ID:', cartItem.id)
      }
    }

    console.log('Line items:', line_items)
    console.log('Total:', total)

    const orderData = {
      name,
      email,
      city,
      postalCode,
      streetAddress,
      // country,
      user,
      cartProducts: orderCartProducts,
      total,
    }

    if (OFFLINE_CHECKOUT_BYPASS) {
      /*
       * TEMPORARY OFFLINE CHECKOUT BYPASS
       * This block intentionally skips Stripe so checkout can be tested without internet.
       * It still writes the user order and seller order records to MongoDB, then sends
       * the browser straight to the success page. Remove this block or set
       * OFFLINE_CHECKOUT_BYPASS to false to restore the real payment flow.
       */
      const order = await Order.create({
        ...orderData,
        paid: true,
        status: 'processing',
      })

      for (const cartItem of orderCartProducts) {
        const productInfo = productsById.get(cartItem.product.toString())

        if (!productInfo?.seller) {
          continue
        }

        await SellerOrder.create({
          name,
          email,
          city,
          postalCode,
          streetAddress,
          // country,
          paid: true,
          status: 'processing',
          cartProduct: {
            product: cartItem.product,
            quantity: cartItem.quantity,
            price: cartItem.price,
            selectedColor: cartItem.selectedColor || '',
            selectedSize: cartItem.selectedSize || '',
          },
          seller: productInfo.seller,
          user,
        })
      }

      return NextResponse.json(
        {
          url: `/checkout/success?order_id=${order._id}`,
          orderId: order._id,
          bypassedStripe: true,
        },
        { status: 200 },
      )
    }

    // Create Stripe checkout session
    let session
    try {
      session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items,
        mode: 'payment',
        success_url: `${process.env.NEXT_PUBLIC_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.NEXT_PUBLIC_URL}/checkout/canceled`,
        metadata: {
          orderData: JSON.stringify(orderData),
        },
        payment_intent_data: {
          metadata: {
            orderData: JSON.stringify(orderData),
          },
        },
      })
      console.log('Stripe session created:', session.id)
    } catch (error) {
      console.error('Error creating Stripe session:', error)
      return NextResponse.json(
        { error: 'Error creating Stripe session', details: error.message },
        { status: 500 },
      )
    }

    return NextResponse.json(
      {
        url: session.url,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        details: error.message,
        stack: error.stack,
      },
      { status: 500 },
    )
  }
}
