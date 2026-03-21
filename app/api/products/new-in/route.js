import connect from '@/utils/config/dbConnection'
import { Product } from '@/utils/models/Product'
import { NextResponse } from 'next/server'

export async function GET() {
  await connect()

  const [men, women, kid] = await Promise.all([
    Product.find({ new: true, type: 'men' })
      .select('_id name displayImage price images baseSlug colorName')
      .sort({ createdAt: -1 })
      .limit(15)
      .lean(),
    Product.find({ new: true, type: 'women' })
      .select('_id name displayImage price images baseSlug colorName')
      .sort({ createdAt: -1 })
      .limit(15)
      .lean(),
    Product.find({ new: true, type: 'kid' })
      .select('_id name displayImage price images baseSlug colorName')
      .sort({ createdAt: -1 })
      .limit(15)
      .lean(),
  ])

  return NextResponse.json({ men, women, kid })
}
