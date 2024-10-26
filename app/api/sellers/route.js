import connect from '@/utils/config/dbConnection'
import { Seller } from '@/utils/models/Seller'
import { NextResponse } from 'next/server'

export async function GET() {
  await connect()

  const foundSellers = await Seller.find({}).populate('user').sort({ createdAt: -1 })

  if (foundSellers) {
    return NextResponse.json(foundSellers)
  } else {
    return new NextResponse({ error: 'Cant find sellers' }, { status: 500 })
  }
}
