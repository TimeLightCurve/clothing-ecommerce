import connect from '@/utils/config/dbConnection'
import { ensureProductNavigation } from '@/utils/navigation/syncProductNavigation'
import { NextResponse } from 'next/server'

export async function GET(req) {
  await connect()

  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type')

  if (!type) {
    return NextResponse.json({ error: 'Type is required' }, { status: 400 })
  }

  const navigation = await ensureProductNavigation(type)

  if (!navigation) {
    return NextResponse.json(
      {
        type,
        brands: [],
        categories: [],
        events: [],
      },
      { status: 200 },
    )
  }

  return NextResponse.json({
    type: navigation.type,
    brands: Array.isArray(navigation.brands) ? navigation.brands : [],
    categories: Array.isArray(navigation.categories) ? navigation.categories : [],
    events: Array.isArray(navigation.events) ? navigation.events : [],
  })
}
