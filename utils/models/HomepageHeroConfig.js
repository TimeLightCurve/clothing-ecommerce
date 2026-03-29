import mongoose from 'mongoose'

const heroSectionSchema = new mongoose.Schema(
  {
    slot: {
      type: String,
      enum: ['primary', 'secondaryLeft', 'secondaryRight'],
      required: true,
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    linkTitle: {
      type: String,
      required: true,
      trim: true,
    },
    eventName: {
      type: String,
      required: true,
      trim: true,
    },
    titleLines: {
      type: [String],
      default: [],
    },
  },
  { _id: false },
)

const homepageHeroConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'homepage',
      required: true,
    },
    sections: {
      type: [heroSectionSchema],
      default: [],
    },
  },
  { timestamps: true },
)

if (mongoose.models.HomepageHeroConfig) {
  delete mongoose.models.HomepageHeroConfig
}

export const HomepageHeroConfig = mongoose.model('HomepageHeroConfig', homepageHeroConfigSchema)
