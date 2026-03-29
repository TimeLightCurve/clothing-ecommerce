import mongoose from 'mongoose'

const customerServiceMessageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CustomerServiceConversation',
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    senderRole: {
      type: String,
      enum: ['user', 'admin'],
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    readByAdmin: {
      type: Boolean,
      default: false,
    },
    readByUser: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
)

if (mongoose.models.CustomerServiceMessage) {
  delete mongoose.models.CustomerServiceMessage
}

export const CustomerServiceMessage = mongoose.model(
  'CustomerServiceMessage',
  customerServiceMessageSchema,
)
