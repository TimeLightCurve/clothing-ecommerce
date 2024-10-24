import mongoose from 'mongoose'

const sellerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide the billing's full name"],
    },
    email: {
      type: String,
      required: [true, "Please provide the billing's email"],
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
      required: [true, "Please provide the billing's address"],
    },
    country: {
      type: String,
      required: [true, 'Please provide the country'],
    },
    storeName:{
        type:String,
        required:[true,'Please provide a name for your store']
    },
    ibanNumber:{
        type:String,
        required:[true,'Please provide your IBAN number']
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
    status: {
      type: String,
      enum: ['pending', 'processing', 'confirmed', 'rejected'],
      default: 'pending',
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
  { timestamps: true }
)

const Seller = mongoose.models.Seller || mongoose.model('Seller', sellerSchema)

export default Seller
