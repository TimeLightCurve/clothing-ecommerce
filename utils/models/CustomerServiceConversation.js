import mongoose from 'mongoose'

const customerServiceConversationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
      index: true,
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    lastMessagePreview: {
      type: String,
      default: '',
      trim: true,
    },
    unreadByAdmin: {
      type: Number,
      default: 0,
    },
    unreadByUser: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
)

if (mongoose.models.CustomerServiceConversation) {
  delete mongoose.models.CustomerServiceConversation
}

export const CustomerServiceConversation = mongoose.model(
  'CustomerServiceConversation',
  customerServiceConversationSchema,
)
