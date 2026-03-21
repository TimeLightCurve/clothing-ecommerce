import connect from '@/utils/config/dbConnection'
import { Product } from '@/utils/models/Product'
import { NextResponse } from 'next/server'

export async function GET(req, { params }) {
  await connect()

  const { category } = params
  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type')
  const page = parseInt(searchParams.get('page'))
  const limit = parseInt(searchParams.get('limit'))

  try {
    function createFlexibleSearchPattern(input) {
      const stripped = input.replace(/\s+/g, '').toLowerCase()
      return stripped.split('').join('\\s*')
    }

    const flexiblePattern = createFlexibleSearchPattern(category)
    const categoryRegex = new RegExp(flexiblePattern, 'i')

    const query = { category: categoryRegex }

    if (type) {
      query.type = type
    }

    if (page > 0 && limit > 0) {
      const skip = (page - 1) * limit
      const [foundProducts, total] = await Promise.all([
        Product.find(query).populate('user').sort({ createdAt: -1 }).skip(skip).limit(limit),
        Product.countDocuments(query),
      ])
      return NextResponse.json({
        products: foundProducts,
        total,
        page,
        totalPages: Math.ceil(total / limit),
      })
    }

    const foundProducts = await Product.find(query).populate('user').sort({ createdAt: -1 })

    if (foundProducts && foundProducts.length > 0) {
      return NextResponse.json(foundProducts)
    }

    return new NextResponse(
      JSON.stringify({ error: 'error fetching category products with this name' }),
      { status: 404 },
    )
  } catch (error) {
    return new NextResponse(JSON.stringify({ error: 'error fetching category products' }), {
      status: 500,
    })
  }
}
