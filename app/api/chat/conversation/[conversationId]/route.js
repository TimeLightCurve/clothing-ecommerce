import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import connect from '@/utils/config/dbConnection'
import { CustomerServiceConversation } from '@/utils/models/CustomerServiceConversation'
import { getServerSession } from 'next-auth'
import { NextResponse } from 'next/server'

export async function GET(req, { params }) {
  const session = await getServerSession(authOptions)

  if (!session?.user?._id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await connect()

  const conversation = await CustomerServiceConversation.findById(params.conversationId).populate(
    'user',
    'name email profileImage',
  )

  if (!conversation) {
    return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
  }

  const isAdmin = Boolean(session.user.admin)
  const isOwner = conversation.user?._id?.toString() === session.user._id

  if (!isAdmin && !isOwner) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  return NextResponse.json({ conversation })
}
