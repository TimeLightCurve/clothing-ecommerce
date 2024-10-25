import dbConnect from '@/utils/config/dbConnection'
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
    const sellerDoc = await Seller.findOne({ user })
    console.log('sellerDoc', sellerDoc)

    if (!sellerDoc) {
      return NextResponse.json(
        {
          error: 'Failed to get sellerDoc, sellerDoc is required',
        },
        { status: 400 }
      )
    }
    const sellerOrders = await SellerOrder.find({ sellerId: sellerDoc._id })
      .populate('sellerDoc')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    console.log('sellerOrders', sellerOrders)

    const totalOrders = await SellerOrder.countDocuments({ sellerId: sellerDoc._id })

    console.log('totalOrders', totalOrders)

    const hasMore = totalOrders > skip + sellerOrders.length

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
