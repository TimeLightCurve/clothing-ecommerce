import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import connect from '@/utils/config/dbConnection'
import { CustomerServiceConversation } from '@/utils/models/CustomerServiceConversation'
import { CustomerServiceMessage } from '@/utils/models/CustomerServiceMessage'
import { getServerSession } from 'next-auth'
import { NextResponse } from 'next/server'

async function getAuthorizedConversation(session, conversationId) {
  const conversation = await CustomerServiceConversation.findById(conversationId).populate(
    'user',
    'name email profileImage',
  )

  if (!conversation) {
    return { error: NextResponse.json({ error: 'Conversation not found' }, { status: 404 }) }
  }

  const isAdmin = Boolean(session.user.admin)
  const isOwner = conversation.user?._id?.toString() === session.user._id

  if (!isAdmin && !isOwner) {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  }

  return { conversation, isAdmin, isOwner }
}

export async function GET(req, { params }) {
  const session = await getServerSession(authOptions)

  if (!session?.user?._id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await connect()

  const result = await getAuthorizedConversation(session, params.conversationId)

  if (result.error) {
    return result.error
  }

  const { conversation, isAdmin } = result

  const messages = await CustomerServiceMessage.find({ conversation: conversation._id })
    .populate('sender', 'name email profileImage')
    .sort({ createdAt: 1 })

  if (isAdmin) {
    await Promise.all([
      CustomerServiceMessage.updateMany(
        { conversation: conversation._id, senderRole: 'user', readByAdmin: false },
        { $set: { readByAdmin: true } },
      ),
      CustomerServiceConversation.findByIdAndUpdate(conversation._id, { unreadByAdmin: 0 }),
    ])
  } else {
    await Promise.all([
      CustomerServiceMessage.updateMany(
        { conversation: conversation._id, senderRole: 'admin', readByUser: false },
        { $set: { readByUser: true } },
      ),
      CustomerServiceConversation.findByIdAndUpdate(conversation._id, { unreadByUser: 0 }),
    ])
  }

  return NextResponse.json({ conversation, messages })
}

export async function POST(req, { params }) {
  const session = await getServerSession(authOptions)

  if (!session?.user?._id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await connect()

  const result = await getAuthorizedConversation(session, params.conversationId)

  if (result.error) {
    return result.error
  }

  const { conversation, isAdmin } = result
  const body = await req.json()
  const text = body?.text?.trim()

  if (!text) {
    return NextResponse.json({ error: 'Message text is required' }, { status: 400 })
  }

  const message = await CustomerServiceMessage.create({
    conversation: conversation._id,
    sender: session.user._id,
    senderRole: isAdmin ? 'admin' : 'user',
    text,
    readByAdmin: isAdmin,
    readByUser: !isAdmin,
  })

  await CustomerServiceConversation.findByIdAndUpdate(conversation._id, {
    lastMessageAt: new Date(),
    lastMessagePreview: text.slice(0, 120),
    $inc: isAdmin ? { unreadByUser: 1 } : { unreadByAdmin: 1 },
  })

  const populatedMessage = await CustomerServiceMessage.findById(message._id).populate(
    'sender',
    'name email profileImage',
  )

  return NextResponse.json({ message: populatedMessage }, { status: 201 })
}
