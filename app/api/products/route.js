import connect from '@/utils/config/dbConnection'
import { Product } from '@/utils/models/Product'
import { Seller } from '@/utils/models/Seller'
import { NextResponse } from 'next/server'

export async function GET() {
  await connect()

  const foundProducts = await Product.find({}).populate('user').sort({ createdAt: -1 })

  if (foundProducts) {
    return NextResponse.json(foundProducts)
  } else {
    return new NextResponse({ error: 'Cant find products' }, { status: 500 })
  }
}

export async function POST(req, res) {
  await connect()

  const body = await req.json()

  const {
    name,
    description,
    images,
    category,
    material,
    originalPrice,
    price,
    condition,
    user,
    size,
    weight,
  } = body

  if (!user) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
  }

  const foundSeller = await Seller.findOne({ user })
  console.log('found', foundSeller)

  // const sellerRes = NextResponse.json(foundSeller)
  // console.log('sellerRes', sellerRes)

  const newProduct = await Product.create({
    seller: foundSeller._id,
    name,
    description,
    images,
    category,
    material,
    originalPrice,
    price,
    condition,
    user,
    size,
    weight,
  })

  console.log('new product created: ', newProduct)

  const savedProduct = await newProduct.save()

  return NextResponse.json({
    message: 'Product created successfully',
    success: true,
    savedProduct,
  })
}
