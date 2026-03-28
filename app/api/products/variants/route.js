import connect from '@/utils/config/dbConnection'
import { Product } from '@/utils/models/Product'
import { NextResponse } from 'next/server'

export async function GET(req) {
  await connect()

  const { searchParams } = new URL(req.url)
  const baseSlug = searchParams.get('baseSlug')

  if (!baseSlug) {
    return NextResponse.json({ error: 'baseSlug is required' }, { status: 400 })
  }

  const variants = await Product.find({ baseSlug })
    .select(
      '_id name colorName displayImage images sizes color colorName baseSlug price originalPrice',
    )
    .sort({ createdAt: 1 })

  return NextResponse.json({ variants })
}
