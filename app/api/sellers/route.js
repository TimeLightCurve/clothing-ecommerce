import connect from '@/utils/config/dbConnection'
import { Seller } from '@/utils/models/Seller'
import User from '@/utils/models/User'
import bcryptjs from 'bcryptjs'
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

async function createSellerProfile(userDoc, profileOverrides = {}) {
  const existingSeller = await Seller.findOne({ user: userDoc._id })

  if (existingSeller) {
    await User.findByIdAndUpdate(userDoc._id, { seller: true })
    return existingSeller
  }

  const createdSeller = await Seller.create({
    user: userDoc._id,
    name: profileOverrides.name || userDoc.name,
    email: profileOverrides.email || userDoc.email,
    city: profileOverrides.city || '',
    postalCode: profileOverrides.postalCode || '',
    streetAddress: profileOverrides.streetAddress || '',
    country: profileOverrides.country || '',
    storeName: profileOverrides.storeName || '',
    ibanNumber: profileOverrides.ibanNumber || '',
  })

  await User.findByIdAndUpdate(userDoc._id, { seller: true })

  return createdSeller
}

export async function POST(req) {
  await connect()

  try {
    const body = await req.json()
    const mode = body.mode || 'existing'

    if (mode === 'new') {
      const { name, email, password } = body

      if (!name || !email || !password) {
        return NextResponse.json(
          { error: 'Name, email, and password are required for a new seller account' },
          { status: 400 },
        )
      }

      const existingUser = await User.findOne({ email })

      if (existingUser) {
        return NextResponse.json(
          { error: 'A user with this email already exists' },
          { status: 400 },
        )
      }

      const salt = await bcryptjs.genSalt(10)
      const hashedPassword = await bcryptjs.hash(password, salt)

      const createdUser = await User.create({
        name,
        email,
        password: hashedPassword,
        seller: true,
      })

      const createdSeller = await createSellerProfile(createdUser, { name, email })

      return NextResponse.json(
        {
          message: 'Seller created successfully',
          success: true,
          seller: createdSeller,
          user: createdUser,
        },
        { status: 201 },
      )
    }

    const { email } = body

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const foundUser = await User.findOne({ email })

    if (!foundUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const createdSeller = await createSellerProfile(foundUser)

    return NextResponse.json({
      message: 'Seller promoted successfully',
      success: true,
      seller: createdSeller,
      user: foundUser,
    })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(req) {
  await connect()

  try {
    const { sellerId, userId, email } = await req.json()

    const sellerQuery = sellerId ? { _id: sellerId } : userId ? { user: userId } : null

    if (!sellerQuery && !email) {
      return NextResponse.json(
        { error: 'Seller id, user id, or email is required' },
        { status: 400 },
      )
    }

    const foundSeller = sellerQuery
      ? await Seller.findOne(sellerQuery)
      : await Seller.findOne({ email })

    if (!foundSeller) {
      const foundUser = email ? await User.findOne({ email }) : userId ? await User.findById(userId) : null

      if (foundUser) {
        await User.findByIdAndUpdate(foundUser._id, { seller: false })
      }

      return NextResponse.json({ message: 'Seller role removed' })
    }

    await User.findByIdAndUpdate(foundSeller.user, { seller: false })
    await Seller.findByIdAndDelete(foundSeller._id)

    return NextResponse.json({
      message: 'Seller removed successfully',
      success: true,
    })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
