import connect from '@/utils/config/dbConnection'
import { Product } from '@/utils/models/Product'
import { NextResponse } from 'next/server'

export async function GET(req, res) {
  await connect()
  const { params } = res
  const searchTerm = params?.search

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page'))
  const limit = parseInt(searchParams.get('limit'))

  // Function to convert search term to a more flexible regex pattern
  function createFlexibleSearchRegex(searchTerm) {
    // Escape special regex characters to avoid errors and unintended behavior
    const escapedSearchTerm = searchTerm.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')
    // Insert optional whitespace between each character
    const regexPattern = escapedSearchTerm.split('').join('\\s*')
    return new RegExp(regexPattern, 'i') // Case insensitive regex
  }

  const searchTermRegex = createFlexibleSearchRegex(searchTerm)

  const query = {
    $or: [{ name: { $regex: searchTermRegex } }, { shortDescription: { $regex: searchTermRegex } }],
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

  if (foundProducts) {
    return NextResponse.json(foundProducts)
  } else {
    return new NextResponse('Cant fetch products, something went wrong', {
      status: 500,
    })
  }
}
