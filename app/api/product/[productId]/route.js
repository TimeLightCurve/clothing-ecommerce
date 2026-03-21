import connect from '@/utils/config/dbConnection'
import { Product } from '@/utils/models/Product'
import { rebuildProductNavigation } from '@/utils/navigation/syncProductNavigation'
import { NextResponse } from 'next/server'

export async function GET(req, { params }) {
  await connect()
  const { productId } = params

  try {
    const product = await Product.findById(productId)
      .populate('styleWith', '_id name displayImage price images')
      .populate('similarProducts', '_id name displayImage price images')
      .populate('alsoBought', '_id name displayImage price images')
    if (!product) {
      return NextResponse.json({ error: 'product not found' }, { status: 404 })
    }
    return NextResponse.json(product)
  } catch (error) {
    return NextResponse.json({ error: 'errot fetching product' }, { status: 500 })
  }
}

export async function PUT(req, { params }) {
  await connect()
  const { productId } = params
  const body = await req.json()

  try {
    const existingProduct = await Product.findById(productId)

    if (!existingProduct) {
      return NextResponse.json({ error: 'product not found' }, { status: 404 })
    }

    const updatedProduct = await Product.findByIdAndUpdate(productId, body, {
      new: true,
      runValidators: true,
    })

    await rebuildProductNavigation(updatedProduct.type)

    if (existingProduct.type !== updatedProduct.type) {
      await rebuildProductNavigation(existingProduct.type)
    }

    return NextResponse.json(updatedProduct)
  } catch (error) {
    return NextResponse.json({ error: 'errot updating product' }, { status: 500 })
  }
}

export async function DELETE(req, { params }) {
  await connect()
  const { productId } = params

  try {
    const deletedProduct = await Product.findByIdAndDelete(productId)

    if (!deletedProduct) {
      return NextResponse.json({ error: 'product not found' }, { status: 404 })
    }

    await rebuildProductNavigation(deletedProduct.type)

    return NextResponse.json({ message: 'product deleted sucessfully' })
  } catch (error) {
    return NextResponse.json({ error: 'errot deleting product' }, { status: 500 })
  }
}
