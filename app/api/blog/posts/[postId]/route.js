import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { deleteBlogPost, updateBlogPost } from '@/utils/blog/blogPosts'
import { getServerSession } from 'next-auth'
import { NextResponse } from 'next/server'

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  return Boolean(session?.user?.admin)
}

export async function PUT(req, { params }) {
  const isAdmin = await requireAdmin()

  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const post = await updateBlogPost(params.postId, body)

    if (!post) {
      return NextResponse.json({ error: 'پست پیدا نشد' }, { status: 404 })
    }

    return NextResponse.json(post)
  } catch (error) {
    return NextResponse.json(
      { error: error.message || 'خطا در به روزرسانی پست بلاگ' },
      { status: 400 },
    )
  }
}

export async function DELETE(req, { params }) {
  const isAdmin = await requireAdmin()

  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const post = await deleteBlogPost(params.postId)

  if (!post) {
    return NextResponse.json({ error: 'پست پیدا نشد' }, { status: 404 })
  }

  return NextResponse.json({ message: 'پست با موفقیت حذف شد' })
}
