import connect from '@/utils/config/dbConnection'
import { Product } from '@/utils/models/Product'
import { Seller } from '@/utils/models/Seller'
import { NextResponse } from 'next/server'

export async function GET(req) {
  await connect()

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') || 1)
  const limit = parseInt(searchParams.get('limit') || 12)

  const skip = (page - 1) * limit

  const user = searchParams.get('user')

  try {
    const foundProducts = await Product.find({ user })
      .populate('user')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const totalProducts = await Product.countDocuments({ user })

    if (foundProducts && foundProducts.length > 0) {
      return NextResponse.json({
        products: foundProducts,
        total: totalProducts,
        page: page,
        totalPages: Math.ceil(totalProducts / limit),
      })
    } else {
      return new NextResponse({ error: 'there is no item from this seller' }, { status: 404 })
    }
  } catch (error) {
    return new NextResponse({ error: 'error fetching seller products' }, { status: 500 })
  }
}

export async function PUT(req) {
  await connect()

  const { user, newProduct } = await req.json()
  try {
    const foundSeller = await Seller.findOneAndUpdate(
      { user },
      { products: [...products, newProduct] },
      { new: true, runValidators: true }
    )
    if (!updatedUser) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({
      message: 'Seller registered successfully',
      user: {
        admin: updatedUser.admin,
        seller: updatedUser.seller,
        profileImage: updatedUser.profileImage,
      },
    })
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json({ message: 'Error updating user' }, { status: 500 })
  }
}
