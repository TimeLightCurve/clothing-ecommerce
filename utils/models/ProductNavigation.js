import mongoose from 'mongoose'

const productNavigationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['men', 'women', 'kid'],
      required: true,
      unique: true,
      index: true,
    },
    brands: {
      type: [String],
      default: [],
    },
    categories: {
      type: [String],
      default: [],
    },
    events: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
)

if (mongoose.models.ProductNavigation) {
  delete mongoose.models.ProductNavigation
}

export const ProductNavigation = mongoose.model('ProductNavigation', productNavigationSchema)
