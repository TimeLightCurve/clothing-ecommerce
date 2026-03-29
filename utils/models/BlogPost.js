import mongoose from 'mongoose'

const blogContentBlockSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['paragraph', 'subheading', 'image', 'list'],
      required: true,
    },
    text: {
      type: String,
      trim: true,
    },
    imageUrl: {
      type: String,
      trim: true,
    },
    alt: {
      type: String,
      trim: true,
    },
    caption: {
      type: String,
      trim: true,
    },
    items: {
      type: [String],
      default: [],
    },
  },
  { _id: false },
)

const blogPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    excerpt: {
      type: String,
      required: true,
      trim: true,
    },
    coverImage: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String,
      required: true,
      trim: true,
    },
    authorRole: {
      type: String,
      required: true,
      trim: true,
    },
    authorImage: {
      type: String,
      default: '/profileblog.png',
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    readTime: {
      type: String,
      required: true,
      trim: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    contentBlocks: {
      type: [blogContentBlockSchema],
      default: [],
    },
  },
  { timestamps: true },
)

if (mongoose.models.BlogPost) {
  delete mongoose.models.BlogPost
}

export const BlogPost = mongoose.model('BlogPost', blogPostSchema)
