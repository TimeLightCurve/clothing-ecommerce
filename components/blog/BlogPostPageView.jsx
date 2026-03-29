import BlogPostContent from '@/components/blog/BlogPostContent'
import { ArrowRight, Clock3, Tag, UserRound } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export default function BlogPostPageView({ post }) {
  return (
    <div
      className="min-h-screen bg-stone-50 font-nian"
      dir="rtl"
    >
      <header className="border-b border-black bg-black text-white">
        <div className="mx-auto w-full px-4 py-14 text-right md:px-8">
          <Link
            href="/blog"
            className="mb-6 inline-flex items-center gap-2 text-sm text-white/70 transition hover:text-white"
          >
            <ArrowRight className="h-4 w-4" />
            بازگشت به مجله
          </Link>
          <h1 className="ios-persian-title text-4xl font-black leading-tight md:text-6xl">{post.title}</h1>
          <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-white/65">
            <span className="inline-flex items-center gap-2">
              <Clock3 className="h-4 w-4" />
              {post.displayDate}
            </span>
            <span className="inline-flex items-center gap-2">
              <UserRound className="h-4 w-4" />
              {post.author}
            </span>
            <span className="inline-flex items-center gap-2">
              <Tag className="h-4 w-4" />
              {post.category}
            </span>
            <span>{post.readTime}</span>
          </div>
        </div>
      </header>

      <article className="px-4 py-14 md:px-8">
        <div className="mx-auto max-w-6xl overflow-hidden border border-black/10 bg-white shadow-sm">
          <div className="relative h-80 border-b border-black/10 bg-stone-100 md:h-[28rem]">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover"
            />
          </div>
          <div className="space-y-8 p-6 text-right md:p-10">
            <BlogPostContent blocks={post.contentBlocks} />
          </div>
        </div>
      </article>

      <section className="border-y border-black/10 bg-white px-4 py-10 md:px-8">
        <div className="mx-auto flex max-w-4xl items-center gap-4 text-right">
          <Image
            src={post.authorImage || '/profileblog.png'}
            alt={post.author}
            width={88}
            height={88}
            className="rounded-2xl object-cover"
          />
          <div>
            <h3 className="text-xl font-black text-black">{post.author}</h3>
            <p className="mt-1 text-sm text-black/55">{post.authorRole}</p>
          </div>
        </div>
      </section>
    </div>
  )
}