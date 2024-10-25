import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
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
      type: String,
    },
    material: {
      type: String,
    },
    condition: {
      type: String,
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
    size: {
      type: String,
      default: '12mm x 12mm',
    },
    weight: {
      type: String,
      default: '12g',
    },
    glass: {
      type: String,
      default: 'Saphire Glass',
    },
  },
  { timestamps: true }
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

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema)
