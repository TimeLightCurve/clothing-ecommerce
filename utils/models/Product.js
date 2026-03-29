import mongoose from 'mongoose'

const productSizeSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true,
    },
    inStock: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false },
)

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
    },
    baseSlug: {
      type: String,
      index: true,
    },
    colorName: {
      type: String,
      default: '',
      trim: true,
    },
    displayImage: {
      type: String,
      default: '',
    },
    color: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
    },
    images: [{ type: String }],
    price: {
      type: Number,
    },
    originalPrice: {
      type: Number,
    },
    category: {
      type: [String],
      default: [],
    },
    events: {
      type: [String],
      default: [],
    },
    brand: {
      type: String,
    },
    styleWith: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    similarProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    alsoBought: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    type: {
      type: String,
      enum: ['men', 'women', 'kid'],
      default: 'men',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Seller',
    },
    reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Review' }],
    averageRating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    featured: {
      type: Boolean,
      default: false,
    },
    new: {
      type: Boolean,
      default: false,
    },
    sizes: {
      type: [productSizeSchema],
      default: [],
    },
    properties: {
      type: Map,
      of: String,
      default: {},
    },
  },
  { timestamps: true },
)

productSchema.methods.hasUserPurchased = async function (userId) {
  const Order = mongoose.model('Order')
  const order = await Order.findOne({
    user: userId,
    cartProducts: this._id,
    status: 'delivered',
    paid: true,
  })
  return !!order
}

// Delete cached model during Next.js HMR so schema changes (new fields) take effect
if (mongoose.models.Product) {
  delete mongoose.models.Product
}

export const Product = mongoose.model('Product', productSchema)
