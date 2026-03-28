import mongoose from 'mongoose'

const sellerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    name: {
      type: String,
      required: [true, "Please provide the seller's full name"],
    },
    email: {
      type: String,
      required: [true, "Please provide the seller's email"],
    },
    city: {
      type: String,
      default: '',
    },
    postalCode: {
      type: String,
      default: '',
    },
    streetAddress: {
      type: String,
      default: '',
    },
    country: {
      type: String,
      default: '',
    },
    storeName: {
      type: String,
      default: '',
    },
    ibanNumber: {
      type: String,
      default: '',
    },
    products: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        price: Number,
      },
    ],
    updatedAt: {
      type: Date,
      default: Date.now,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
)

export const Seller = mongoose.models.Seller || mongoose.model('Seller', sellerSchema)
