import dbConnect from '@/utils/config/dbConnection'
import Order from '@/utils/models/Order'
import { Product } from '@/utils/models/Product'
import { NextResponse } from 'next/server'

function normalizeOrderSelections(order) {
  const plainOrder = order.toObject ? order.toObject() : order

  return {
    ...plainOrder,
    cartProducts: (plainOrder.cartProducts || []).map((item) => {
      const product = item.product || {}
      const selectedSize =
        item.selectedSize ||
        product.sizes?.find((size) => size.inStock)?.label ||
        product.sizes?.[0]?.label ||
        ''

      return {
        ...item,
        selectedColor: item.selectedColor || product.colorName || '',
        selectedSize,
      }
    }),
  }
}

export async function GET(req) {
  await dbConnect()

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page')) || 1
  const limit = parseInt(searchParams.get('limit')) || 5

  const email = searchParams.get('email')

  if (!email) {
    return NextResponse.json(
      {
        error: 'Failed to get email, email is required',
      },
      { status: 400 },
    )
  }

  const skip = (page - 1) * limit

  try {
    const orders = await Order.find({ email })
      .populate({
        path: 'cartProducts.product',
        model: Product,
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const normalizedOrders = orders.map(normalizeOrderSelections)

    const totalOrders = await Order.countDocuments({ email })
    const hasMore = totalOrders > skip + orders.length

    return NextResponse.json({
      orders: normalizedOrders,
      hasMore,
      totalOrders,
    })
  } catch (error) {
    console.log('Error fetching orders:', error)
    return NextResponse.json(
      {
        error: 'Internal server error at api/order',
      },
      { status: 500 },
    )
  }
}

export async function PUT(req) {
  await dbConnect()

  try {
    const { orderId, status } = await req.json()

    if (!orderId) {
      return NextResponse.json(
        {
          error: 'order id is required',
        },
        { status: 400 },
      )
    }

    const allowedStatuses = ['processing', 'shipped', 'delivered', 'cancelled', 'payment_failed']
    const nextStatus = allowedStatuses.includes(status) ? status : 'delivered'

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      {
        status: nextStatus,
      },
      { new: true },
    ).populate({
      path: 'cartProducts',
      model: Product,
    })

    if (!updatedOrder) {
      return NextResponse.json(
        {
          error: 'order not found',
        },
        { status: 404 },
      )
    }

    return NextResponse.json({
      message: `Order status updated to ${nextStatus}`,
      order: updatedOrder,
    })
  } catch (error) {
    console.log('Error fetching orders:', error)
    return NextResponse.json(
      {
        error: 'Internal server error at api/order',
      },
      { status: 500 },
    )
  }
}
