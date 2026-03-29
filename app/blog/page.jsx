import BlogPostCard from '@/components/blog/BlogPostCard'
import { getAllBlogPosts } from '@/utils/blog/blogPosts'

function formatDate(value) {
  return new Intl.DateTimeFormat('fa-IR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value))
}

const BlogPage = async () => {
  const posts = await getAllBlogPosts()
  const normalizedPosts = posts.map((post) => ({
    ...post,
    displayDate: formatDate(post.publishedAt),
  }))
  const featuredPost = normalizedPosts.find((post) => post.featured) || normalizedPosts[0]
  const latestPosts = normalizedPosts.filter((post) => post._id !== featuredPost?._id)

  return (
    <div
      className="min-h-screen bg-white font-nian"
      dir="rtl"
    >
      <header className="border-b border-black bg-black text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-16 text-right md:px-8 lg:px-12">
          <p className="ios-persian-title text-sm font-black tracking-[0.25em] text-white/50">
            مجله اوتیس
          </p>
          <h1 className="ios-persian-title text-4xl font-black leading-tight md:text-6xl">
            استایل، لباس و ایده های پوشیدن
          </h1>
          <p className="max-w-3xl text-base leading-8 text-white/75 md:text-lg">
            مجموعه ای از مقاله های فارسی درباره ترندهای لباس، ساخت کمد کاربردی، استایل شهری و انتخاب
            آیتم هایی که در استفاده روزانه واقعا پوشیدنی باشند.
          </p>
        </div>
      </header>

      <section className="border-b border-black/10 bg-stone-50 px-4 py-14 md:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-black text-black md:text-4xl">مقاله منتخب</h2>
            <span className="text-sm font-semibold text-black/50">پیشنهاد هفته</span>
          </div>

          {featuredPost ? (
            <BlogPostCard
              post={featuredPost}
              featured
            />
          ) : null}
        </div>
      </section>

      <section className="bg-white px-4 py-14 md:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-black text-black md:text-4xl">آخرین مقاله ها</h2>
            <span className="text-sm font-semibold text-black/50">چهار مطلب تازه</span>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
            {latestPosts.map((post) => (
              <BlogPostCard
                key={post._id}
                post={post}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default BlogPage
