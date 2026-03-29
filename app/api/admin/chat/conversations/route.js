import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import connect from '@/utils/config/dbConnection'
import { CustomerServiceConversation } from '@/utils/models/CustomerServiceConversation'
import { getServerSession } from 'next-auth'
import { NextResponse } from 'next/server'

export async function GET() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.admin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await connect()

  const conversations = await CustomerServiceConversation.find({})
    .populate('user', 'name email profileImage')
    .sort({ lastMessageAt: -1, updatedAt: -1 })

  return NextResponse.json({ conversations })
}
