import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import connect from '@/utils/config/dbConnection'
import { CustomerServiceConversation } from '@/utils/models/CustomerServiceConversation'
import { getServerSession } from 'next-auth'
import { NextResponse } from 'next/server'

export async function GET() {
  const session = await getServerSession(authOptions)

  if (!session?.user?._id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await connect()

  const conversation = await CustomerServiceConversation.findOne({
    user: session.user._id,
    status: 'open',
  })
    .populate('user', 'name email profileImage')
    .sort({ lastMessageAt: -1 })

  return NextResponse.json({ conversation })
}

export async function POST() {
  const session = await getServerSession(authOptions)

  if (!session?.user?._id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await connect()

  let conversation = await CustomerServiceConversation.findOne({
    user: session.user._id,
    status: 'open',
  })
    .populate('user', 'name email profileImage')
    .sort({ lastMessageAt: -1 })

  if (!conversation) {
    conversation = await CustomerServiceConversation.create({
      user: session.user._id,
      status: 'open',
    })

    conversation = await CustomerServiceConversation.findById(conversation._id).populate(
      'user',
      'name email profileImage',
    )
  }

  return NextResponse.json({ conversation })
}
