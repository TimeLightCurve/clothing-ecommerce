import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { createBlogPost, ensureBlogPostsSeeded, getAllBlogPosts } from '@/utils/blog/blogPosts'
import { getServerSession } from 'next-auth'
import { NextResponse } from 'next/server'

export async function GET() {
  await ensureBlogPostsSeeded()
  const posts = await getAllBlogPosts()
  return NextResponse.json(posts)
}

export async function POST(req) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.admin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const post = await createBlogPost(body)
    return NextResponse.json(post, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: error.message || 'خطا در ایجاد پست بلاگ' }, { status: 400 })
  }
}
