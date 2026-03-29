import connect from '@/utils/config/dbConnection'
import { DEFAULT_BLOG_POSTS } from '@/utils/blog/defaultBlogPosts'
import { BlogPost } from '@/utils/models/BlogPost'

function trimString(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function normalizeList(values) {
  return Array.isArray(values) ? values.map((item) => trimString(item)).filter(Boolean) : []
}

export function slugifyBlogValue(value) {
  return trimString(value)
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export function serializeBlogPost(post) {
  const plainPost = typeof post?.toObject === 'function' ? post.toObject() : post

  return {
    ...plainPost,
    _id: plainPost?._id?.toString?.() || plainPost?._id || '',
    publishedAt: plainPost?.publishedAt ? new Date(plainPost.publishedAt).toISOString() : null,
    createdAt: plainPost?.createdAt ? new Date(plainPost.createdAt).toISOString() : null,
    updatedAt: plainPost?.updatedAt ? new Date(plainPost.updatedAt).toISOString() : null,
  }
}

export function normalizeBlogContentBlocks(blocks) {
  return Array.isArray(blocks)
    ? blocks
        .map((block) => {
          const type = trimString(block?.type)

          if (type === 'paragraph' || type === 'subheading') {
            const text = trimString(block?.text)
            return text ? { type, text } : null
          }

          if (type === 'image') {
            const imageUrl = trimString(block?.imageUrl)

            if (!imageUrl) {
              return null
            }

            return {
              type,
              imageUrl,
              alt: trimString(block?.alt),
              caption: trimString(block?.caption),
            }
          }

          if (type === 'list') {
            const items = normalizeList(block?.items)
            return items.length ? { type, items } : null
          }

          return null
        })
        .filter(Boolean)
    : []
}

export function normalizeBlogPostInput(input) {
  const title = trimString(input?.title)
  const slug = slugifyBlogValue(input?.slug || title)
  const excerpt = trimString(input?.excerpt)
  const coverImage = trimString(input?.coverImage)
  const author = trimString(input?.author)
  const authorRole = trimString(input?.authorRole)
  const authorImage = trimString(input?.authorImage) || '/profileblog.png'
  const category = trimString(input?.category)
  const readTime = trimString(input?.readTime)
  const publishedAt = input?.publishedAt ? new Date(input.publishedAt) : new Date()
  const contentBlocks = normalizeBlogContentBlocks(input?.contentBlocks)

  if (!title || !slug || !excerpt || !coverImage || !author || !authorRole || !category || !readTime) {
    throw new Error('اطلاعات اصلی پست کامل نیست.')
  }

  if (Number.isNaN(publishedAt.getTime())) {
    throw new Error('تاریخ انتشار معتبر نیست.')
  }

  if (!contentBlocks.length) {
    throw new Error('برای پست حداقل یک بخش محتوا وارد کنید.')
  }

  return {
    title,
    slug,
    excerpt,
    coverImage,
    author,
    authorRole,
    authorImage,
    category,
    readTime,
    featured: Boolean(input?.featured),
    publishedAt,
    contentBlocks,
  }
}

export async function ensureUniqueBlogSlug(baseSlug, existingPostId) {
  const normalizedSlug = slugifyBlogValue(baseSlug)

  if (!normalizedSlug) {
    throw new Error('اسلاگ معتبر نیست.')
  }

  let candidateSlug = normalizedSlug
  let suffix = 1

  while (true) {
    const existingPost = await BlogPost.findOne({ slug: candidateSlug }).select('_id').lean()

    if (!existingPost || String(existingPost._id) === String(existingPostId || '')) {
      return candidateSlug
    }

    suffix += 1
    candidateSlug = `${normalizedSlug}-${suffix}`
  }
}

async function clearFeaturedFlag(excludedPostId) {
  const filter = excludedPostId ? { _id: { $ne: excludedPostId } } : {}
  await BlogPost.updateMany(filter, { $set: { featured: false } })
}

export async function ensureBlogPostsSeeded() {
  await connect()
  const count = await BlogPost.estimatedDocumentCount()

  if (count > 0) {
    return
  }

  await BlogPost.insertMany(DEFAULT_BLOG_POSTS)
}

export async function getAllBlogPosts() {
  await ensureBlogPostsSeeded()
  const posts = await BlogPost.find({}).sort({ featured: -1, publishedAt: -1, createdAt: -1 }).lean()
  return posts.map(serializeBlogPost)
}

export async function getBlogPostBySlug(slug) {
  await ensureBlogPostsSeeded()
  const post = await BlogPost.findOne({ slug }).lean()
  return post ? serializeBlogPost(post) : null
}

export async function createBlogPost(input) {
  await connect()
  const normalizedInput = normalizeBlogPostInput(input)
  const slug = await ensureUniqueBlogSlug(normalizedInput.slug)

  if (normalizedInput.featured) {
    await clearFeaturedFlag()
  }

  const createdPost = await BlogPost.create({
    ...normalizedInput,
    slug,
  })

  return serializeBlogPost(createdPost)
}

export async function updateBlogPost(postId, input) {
  await connect()
  const normalizedInput = normalizeBlogPostInput(input)
  const slug = await ensureUniqueBlogSlug(normalizedInput.slug, postId)

  if (normalizedInput.featured) {
    await clearFeaturedFlag(postId)
  }

  const updatedPost = await BlogPost.findByIdAndUpdate(
    postId,
    {
      ...normalizedInput,
      slug,
    },
    {
      new: true,
      runValidators: true,
    },
  )

  if (!updatedPost) {
    return null
  }

  return serializeBlogPost(updatedPost)
}

export async function deleteBlogPost(postId) {
  await connect()
  const deletedPost = await BlogPost.findByIdAndDelete(postId)

  if (!deletedPost) {
    return null
  }

  const featuredPost = await BlogPost.findOne({ featured: true }).select('_id').lean()

  if (!featuredPost) {
    const newestPost = await BlogPost.findOne({}).sort({ publishedAt: -1, createdAt: -1 })
    if (newestPost) {
      newestPost.featured = true
      await newestPost.save()
    }
  }

  return serializeBlogPost(deletedPost)
}