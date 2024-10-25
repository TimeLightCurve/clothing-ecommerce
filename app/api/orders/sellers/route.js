import dbConnect from '@/utils/config/dbConnection'
import { Product } from '@/utils/models/Product'
import { Seller } from '@/utils/models/Seller'
import SellerOrder from '@/utils/models/SellerOrder'
import { NextResponse } from 'next/server'

export async function GET(req) {
  await dbConnect()

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page')) || 1
  const limit = parseInt(searchParams.get('limit')) || 5

  const user = searchParams.get('user')

  if (!user) {
    return NextResponse.json(
      {
        error: 'Failed to get user, user is required',
      },
      { status: 400 }
    )
  }

  const skip = (page - 1) * limit

  try {
    const sellerId = await Seller.findOne({ user })
    if(!sellerId){
         return NextResponse.json(
           {
             error: 'Failed to get seller, seller is required',
           },
           { status: 400 }
         )
    }
    const sellerOrders = await SellerOrder.find({ sellerId })
      .populate('seller')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const totalOrders = await SellerOrder.countDocuments({ sellerId })
    const hasMore = totalOrders > skip + orders.length

    return NextResponse.json({
      sellerOrders,
      hasMore,
      totalOrders,
    })
  } catch (error) {
    console.log('Error fetching orders:', error)
    return NextResponse.json(
      {
        error: 'Internal server error at api/order/seller',
      },
      { status: 500 }
    )
  }
}

// export async function PUT(req) {
//   await dbConnect()

//   try {
//     const { orderId } = await req.json()

//     if (!orderId) {
//       return NextResponse.json(
//         {
//           error: 'order id is required',
//         },
//         { status: 400 }
//       )
//     }

//     const updatedOrder = await Order.findByIdAndUpdate(
//       orderId,
//       {
//         status: 'delivered',
//       },
//       { new: true }
//     ).populate({
//       path: 'cartProducts',
//       model: Product,
//     })

//     if (!updatedOrder) {
//       return NextResponse.json(
//         {
//           error: 'order not found',
//         },
//         { status: 404 }
//       )
//     }

//     return NextResponse.json({
//       message: 'Order status updated to delivered',
//       order: updatedOrder,
//     })
//   } catch (error) {
//     console.log('Error fetching orders:', error)
//     return NextResponse.json(
//       {
//         error: 'Internal server error at api/order',
//       },
//       { status: 500 }
//     )
//   }
// }
