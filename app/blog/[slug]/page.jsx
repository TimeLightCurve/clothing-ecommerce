import BlogPostPageView from '@/components/blog/BlogPostPageView'
import { getAllBlogPosts, getBlogPostBySlug } from '@/utils/blog/blogPosts'
import { notFound } from 'next/navigation'

function formatDate(value) {
  return new Intl.DateTimeFormat('fa-IR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value))
}

export async function generateStaticParams() {
  const posts = await getAllBlogPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }) {
  const post = await getBlogPostBySlug(params.slug)

  if (!post) {
    return {
      title: 'مقاله پیدا نشد',
    }
  }

  return {
    title: `${post.title} | مجله اوتیس`,
    description: post.excerpt,
  }
}

export default async function BlogPostPage({ params }) {
  const post = await getBlogPostBySlug(params.slug)

  if (!post) {
    notFound()
  }

  return (
    <BlogPostPageView
      post={{
        ...post,
        displayDate: formatDate(post.publishedAt),
      }}
    />
  )
}
