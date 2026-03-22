import dbConnect from '@/utils/config/dbConnection'
import Order from '@/utils/models/Order'
import { Product } from '@/utils/models/Product'
import { NextResponse } from 'next/server'

export async function GET(req) {
  await dbConnect()

  const { searchParams } = new URL(req.url)
  const sessionId = searchParams.get('sessionId')

  if (!sessionId) {
    return NextResponse.json({ error: 'sessionId is required' }, { status: 400 })
  }

  try {
    const order = await Order.findOne({ stripeSessionId: sessionId }).populate({
      path: 'cartProducts.product',
      model: Product,
    })

    if (!order) {
      return NextResponse.json({ order: null }, { status: 200 })
    }

    return NextResponse.json({ order }, { status: 200 })
  } catch (error) {
    console.error('Error fetching order by session:', error)
    return NextResponse.json(
      { error: 'Internal server error while fetching order' },
      { status: 500 },
    )
  }
}
