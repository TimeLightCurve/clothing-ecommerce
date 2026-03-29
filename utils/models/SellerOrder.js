import mongoose from 'mongoose'

const sellerOrderSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide the customer's full name"],
    },
    email: {
      type: String,
      required: [true, "Please provide the customer's email"],
    },
    city: {
      type: String,
      required: [true, 'Please provide the city'],
    },
    postalCode: {
      type: String,
      required: [true, 'Please provide the postal code'],
    },
    streetAddress: {
      // Changed from streetAdress to streetAddress
      type: String,
      required: [true, "Please provide the customer's address"],
    },
    // country: {
    //   type: String,
    //   required: [true, 'Please provide the country'],
    // },
    paid: {
      type: Boolean,
      default: false,
    },
    stripeSessionId: {
      type: String,
      default: '',
    },
    stripePaymentIntentId: {
      type: String,
      default: '',
    },
    cartProduct: {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      quantity: Number,
      price: Number,
      selectedColor: {
        type: String,
        default: '',
      },
      selectedSize: {
        type: String,
        default: '',
      },
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Seller',
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['processing', 'shipped', 'delivered', 'cancelled', 'payment_failed'],
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
)

const SellerOrder = mongoose.models.SellerOrder || mongoose.model('SellerOrder', sellerOrderSchema)

export default SellerOrder
