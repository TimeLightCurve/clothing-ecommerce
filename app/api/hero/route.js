import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import connect from '@/utils/config/dbConnection'
import { DEFAULT_HERO_SECTIONS, normalizeHeroSections } from '@/utils/hero/defaultHeroConfig'
import { HomepageHeroConfig } from '@/utils/models/HomepageHeroConfig'
import { Product } from '@/utils/models/Product'
import { getServerSession } from 'next-auth'
import { NextResponse } from 'next/server'

function normalizeList(values) {
  return values
    .map((value) => value?.trim())
    .filter(Boolean)
    .filter(
      (value, index, array) =>
        array.findIndex((item) => item.toLowerCase() === value.toLowerCase()) === index,
    )
    .sort((firstValue, secondValue) => firstValue.localeCompare(secondValue, 'fa'))
}

export async function GET() {
  await connect()

  const [config, availableEvents] = await Promise.all([
    HomepageHeroConfig.findOne({ key: 'homepage' }).lean(),
    Product.distinct('events'),
  ])

  return NextResponse.json({
    sections: config?.sections?.length
      ? normalizeHeroSections(config.sections)
      : DEFAULT_HERO_SECTIONS,
    availableEvents: normalizeList(availableEvents),
  })
}

export async function PUT(req) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.admin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await connect()

  const body = await req.json()
  const sections = normalizeHeroSections(body?.sections)

  const config = await HomepageHeroConfig.findOneAndUpdate(
    { key: 'homepage' },
    {
      key: 'homepage',
      sections,
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    },
  )

  return NextResponse.json({
    message: 'Hero configuration updated successfully',
    sections: config.sections,
  })
}
