import connect from '@/utils/config/dbConnection'
import { Seller } from '@/utils/models/Seller'
import User from '@/utils/models/User'
import { NextResponse } from 'next/server'

export async function PUT(req) {
  try {
    await connect()
    const { email } = await req.json()

    const updatedUser = await User.findOneAndUpdate(
      { email },
      { seller: true },
      { new: true, runValidators: true }
    )

    if (!updatedUser) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({
      message: 'Seller registered successfully',
      user: {
        admin: updatedUser.admin,
        seller: updatedUser.seller,
        profileImage: updatedUser.profileImage,
      },
    })
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json({ message: 'Error updating user' }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    await connect()
    const { user, name, email, city, postalCode, streetAddress, country, storeName, ibanNumber } =
      await request.json()
    const currentUser = await User.findOne({ email })

    if (!currentUser) {
      return NextResponse.json(
        {
          error: 'User not found',
        },
        { status: 400 }
      )
    }

    const newSeller = await Seller.create({
      user,
      name,
      email,
      city,
      postalCode,
      streetAddress,
      country,
      storeName,
      ibanNumber,
    })

    const saveSeller = await newSeller.save()

    return NextResponse.json({
      message: 'Seller created successfully',
      success: true,
      saveSeller,
    })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
