import connect from '@/utils/config/dbConnection'
import { Product } from '@/utils/models/Product'
import { Seller } from '@/utils/models/Seller'
import { rebuildProductNavigation } from '@/utils/navigation/syncProductNavigation'
import { NextResponse } from 'next/server'

export async function GET(req) {
  await connect()

  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type')
  const page = parseInt(searchParams.get('page'))
  const limit = parseInt(searchParams.get('limit'))

  const query = {}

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
    category,
    events,
    originalPrice,
    price,
    user,
    brand,
    type,
    sizes,
    colors,
    slugName,
  } = body

  const isNew = !!body.new

  if (!user) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
  }

  const foundSeller = await Seller.findOne({ user })

  if (!foundSeller) {
    return NextResponse.json(
      { error: 'Register as a seller before creating products' },
      { status: 400 },
    )
  }

  const normalizedSizes = Array.isArray(sizes)
    ? sizes
        .filter((item) => item?.label)
        .map((item) => ({
          label: item.label.trim(),
          inStock: item.inStock !== false,
        }))
    : []

  const normalizedColors = Array.isArray(colors)
    ? colors
        .filter((item) => item?.name?.trim())
        .map((item) => ({
          name: item.name.trim(),
          displayImage: item.displayImage || '',
          images: Array.isArray(item.images) ? item.images.filter(Boolean) : [],
        }))
    : []

  if (!normalizedColors.length) {
    return NextResponse.json({ error: 'At least one color is required' }, { status: 400 })
  }

  const defaultSize =
    normalizedSizes.find((item) => item.inStock)?.label || normalizedSizes[0]?.label

  const normalizedEvents = Array.isArray(events)
    ? events.map((item) => item?.trim()).filter(Boolean)
    : []

  const baseSlug = slugName
    ? slugName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '')
    : name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '')

  const createdProducts = []

  for (const color of normalizedColors) {
    const productName = `${name.trim()}_COLOR_${color.name.toUpperCase()}`
    const allImages = [...color.images, color.displayImage].filter(Boolean)

    const newProduct = await Product.create({
      seller: foundSeller._id,
      name: productName,
      baseSlug,
      colorName: color.name,
      displayImage: color.displayImage,
      color: color.name,
      description,
      images: allImages,
      category,
      events: normalizedEvents,
      originalPrice,
      price,
      user,
      brand,
      type,
      new: isNew,
      sizes: normalizedSizes,
    })

    createdProducts.push(newProduct)
  }

  // Register all created products with the seller
  const productEntries = createdProducts.map((p) => ({
    product: p._id,
    price: p.price,
  }))

  await Seller.findOneAndUpdate(
    { user },
    { $push: { products: { $each: productEntries } } },
    { new: true },
  )

  await rebuildProductNavigation(type)

  return NextResponse.json({
    message: `${createdProducts.length} product variant(s) created successfully`,
    success: true,
    savedProducts: createdProducts,
    savedProduct: createdProducts[0],
  })
}
