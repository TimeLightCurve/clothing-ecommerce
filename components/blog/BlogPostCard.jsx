import { ChevronLeft, Clock3, Tag, UserRound } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export default function BlogPostCard({ post, featured = false }) {
  if (featured) {
    return (
      <div className="overflow-hidden border border-black bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr,0.9fr]">
          <div className="relative min-h-[20rem]">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover"
            />
          </div>

          <div className="flex flex-col justify-between gap-6 p-6 text-right md:p-10">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-4 text-sm text-black/55">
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
              </div>

              <h3 className="text-3xl font-black leading-tight text-black md:text-5xl">{post.title}</h3>
              <p className="text-base leading-8 text-black/70 md:text-lg">{post.excerpt}</p>
            </div>

            <div>
              <Link
                href={`/blog/${post.slug}`}
                className="inline-flex items-center gap-3 bg-black px-6 py-3 text-white transition hover:bg-black/85"
              >
                مطالعه مقاله
                <ChevronLeft className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <article className="overflow-hidden border border-black/10 bg-stone-50 transition hover:border-black">
      <div className="relative h-64 w-full overflow-hidden">
        <Image
          src={post.coverImage}
          alt={post.title}
          fill
          className="object-cover transition duration-700 hover:scale-[1.03]"
        />
      </div>

      <div className="space-y-4 p-6 text-right">
        <div className="flex flex-wrap items-center gap-4 text-sm text-black/50">
          <span className="inline-flex items-center gap-2">
            <Clock3 className="h-4 w-4" />
            {post.displayDate}
          </span>
          <span className="inline-flex items-center gap-2">
            <UserRound className="h-4 w-4" />
            {post.author}
          </span>
        </div>

        <h3 className="text-2xl font-black leading-tight text-black">{post.title}</h3>
        <p className="text-base leading-8 text-black/65">{post.excerpt}</p>

        <div className="flex items-center justify-between gap-4 pt-2">
          <span className="text-sm font-black text-black/55">{post.category}</span>
          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex items-center gap-2 text-sm font-black text-black transition hover:text-black/60"
          >
            ادامه مطلب
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  )
}