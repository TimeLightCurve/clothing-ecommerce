import connect from '@/utils/config/dbConnection'
import { Product } from '@/utils/models/Product'
import { Seller } from '@/utils/models/Seller'
import { NextResponse } from 'next/server'

const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  priceLowToHigh: { price: 1, createdAt: -1 },
  priceHighToLow: { price: -1, createdAt: -1 },
  nameAsc: { name: 1 },
  nameDesc: { name: -1 },
}

export async function GET(req) {
  await connect()

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') || '1', 10)
  const limit = parseInt(searchParams.get('limit') || '12', 10)
  const search = searchParams.get('q')?.trim()
  const type = searchParams.get('type')?.trim()
  const sort = searchParams.get('sort') || 'newest'

  const skip = (page - 1) * limit

  const user = searchParams.get('user')

  if (!user) {
    return NextResponse.json({ message: 'User not found' }, { status: 404 })
  }

  const query = { user }

  if (type && ['men', 'women', 'kid'].includes(type)) {
    query.type = type
  }

  if (search) {
    const searchRegex = { $regex: search, $options: 'i' }
    query.$or = [
      { name: searchRegex },
      { brand: searchRegex },
      { category: { $elemMatch: searchRegex } },
      { colorName: searchRegex },
      { color: searchRegex },
    ]
  }

  try {
    const foundProducts = await Product.find(query)
      .populate('user')
      .sort(SORT_MAP[sort] || SORT_MAP.newest)
      .skip(skip)
      .limit(limit)

    const totalProducts = await Product.countDocuments(query)

    return NextResponse.json({
      products: foundProducts,
      total: totalProducts,
      page,
      totalPages: Math.max(1, Math.ceil(totalProducts / limit)),
    })
  } catch (error) {
    return NextResponse.json({ error: 'error fetching seller products' }, { status: 500 })
  }
}

export async function PUT(req) {
  await connect()

  const { user, newProduct } = await req.json()
  try {
    const foundSeller = await Seller.findOneAndUpdate(
      { user },
      { $push: { products: newProduct } },
      { new: true, runValidators: true },
    )
    if (!foundSeller) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({
      message: 'Seller updated successfully',
      seller: foundSeller,
    })
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json({ message: 'Error updating user' }, { status: 500 })
  }
}
