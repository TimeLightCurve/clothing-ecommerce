import connect from '@/utils/config/dbConnection'
import Order from '@/utils/models/Order'
import { Product } from '@/utils/models/Product'
import SellerOrder from '@/utils/models/SellerOrder'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

export const dynamic = 'force-dynamic'

export async function POST(req) {
  console.log('Webhook received')
  console.log('Headers:', JSON.stringify(req.headers))

  await connect()

  let event

  try {
    const body = await req.text()
    console.log('Raw body:', body)

    const signature = req.headers.get('stripe-signature')
    console.log('Stripe signature:', signature)

    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    console.log('Event constructed successfully:', event.type)
  } catch (err) {
    console.error(`Webhook Error: ${err.message}`)
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 })
  }

  // Handle the event
  console.log(`Processing event type ${event.type}`)

  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object
      console.log('Checkout session completed:', session.id)
      await handleSuccessfulPayment(session)
      break
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object
      console.log('Payment intent succeeded:', paymentIntent.id)
      await handleSuccessfulPayment(paymentIntent)
      break
    case 'payment_intent.payment_failed':
      const failedPaymentIntent = event.data.object
      console.log('Payment intent failed:', failedPaymentIntent.id)
      await handleFailedPayment(failedPaymentIntent)
      break
    case 'checkout.session.async_payment_failed':
      const failedSession = event.data.object
      console.log('Checkout session payment failed:', failedSession.id)
      await handleFailedPayment(failedSession)
      break
    // ... other event handlers
    default:
      console.log(`Unhandled event type ${event.type}`)
  }

  return NextResponse.json({ received: true }, { status: 200 })
}

async function handleSuccessfulPayment(paymentObject) {
  const paymentData = extractOrderData(paymentObject)

  if (!paymentData) {
    console.error('No orderData found in payment object metadata')
    return
  }

  const { orderData, stripeSessionId, stripePaymentIntentId } = paymentData

  if (!orderData) {
    console.error('Order payload missing from payment metadata')
    return
  }

  try {
    let order = await findExistingOrder(stripeSessionId, stripePaymentIntentId)

    if (!order) {
      order = await Order.create({
        ...orderData,
        paid: true,
        status: 'processing',
        stripeSessionId,
        stripePaymentIntentId,
      })
    } else {
      order = await Order.findByIdAndUpdate(
        order._id,
        {
          ...orderData,
          paid: true,
          status: 'processing',
          stripeSessionId,
          stripePaymentIntentId,
        },
        { new: true },
      )
    }

    if (stripeSessionId) {
      await createSellerOrders(order, stripeSessionId, stripePaymentIntentId)
    }

    console.log(`Order ${order._id} persisted as paid`)
  } catch (error) {
    console.error(`Error persisting successful order:`, error)
  }
}

async function handleFailedPayment(paymentObject) {
  const paymentData = extractOrderData(paymentObject)

  if (!paymentData) {
    console.error('No orderData found for failed payment event')
    return
  }

  const { orderData, stripeSessionId, stripePaymentIntentId } = paymentData

  if (!orderData) {
    console.error('Order payload missing from failed payment metadata')
    return
  }

  try {
    const existingOrder = await findExistingOrder(stripeSessionId, stripePaymentIntentId)

    if (existingOrder) {
      await Order.findByIdAndUpdate(
        existingOrder._id,
        {
          ...orderData,
          paid: false,
          status: 'payment_failed',
          stripeSessionId,
          stripePaymentIntentId,
        },
        { new: true },
      )
      console.log(`Order ${existingOrder._id} marked as payment_failed`)
      return
    }

    const failedOrder = await Order.create({
      ...orderData,
      paid: false,
      status: 'payment_failed',
      stripeSessionId,
      stripePaymentIntentId,
    })

    console.log(`Failed order ${failedOrder._id} persisted`)
  } catch (error) {
    console.error('Error persisting failed payment order:', error)
  }
}

function extractOrderData(paymentObject) {
  const metadata = paymentObject.metadata || {}
  const orderDataString = metadata.orderData

  if (!orderDataString) {
    return null
  }

  try {
    return {
      orderData: JSON.parse(orderDataString),
      stripeSessionId:
        paymentObject.object === 'checkout.session'
          ? paymentObject.id
          : metadata.stripeSessionId || paymentObject.metadata?.stripeSessionId || null,
      stripePaymentIntentId:
        paymentObject.object === 'payment_intent'
          ? paymentObject.id
          : paymentObject.payment_intent || metadata.stripePaymentIntentId || null,
    }
  } catch (error) {
    console.error('Failed to parse orderData metadata:', error)
    return null
  }
}

async function findExistingOrder(stripeSessionId, stripePaymentIntentId) {
  const query = []

  if (stripeSessionId) {
    query.push({ stripeSessionId })
  }

  if (stripePaymentIntentId) {
    query.push({ stripePaymentIntentId })
  }

  if (!query.length) {
    return null
  }

  return Order.findOne({ $or: query })
}

async function createSellerOrders(order, stripeSessionId, stripePaymentIntentId) {
  if (!order?.cartProducts?.length) {
    return
  }

  for (const cartItem of order.cartProducts) {
    if (!cartItem?.product) {
      continue
    }

    const productDoc = await Product.findById(cartItem.product)
    if (!productDoc?.seller) {
      continue
    }

    const existingSellerOrder = await SellerOrder.findOne({
      $or: [
        stripeSessionId ? { stripeSessionId } : null,
        stripePaymentIntentId ? { stripePaymentIntentId } : null,
      ].filter(Boolean),
      'cartProduct.product': productDoc._id,
    })

    if (existingSellerOrder) {
      continue
    }

    await SellerOrder.create({
      name: order.name,
      email: order.email,
      city: order.city,
      postalCode: order.postalCode,
      streetAddress: order.streetAddress,
      country: order.country,
      paid: true,
      status: 'processing',
      cartProduct: {
        product: productDoc._id,
        quantity: cartItem.quantity,
        price: cartItem.price,
        selectedColor: cartItem.selectedColor || '',
        selectedSize: cartItem.selectedSize || '',
      },
      seller: productDoc.seller,
      user: order.user,
      stripeSessionId,
      stripePaymentIntentId,
    })
  }
}
