import { Product } from '@/utils/models/Product'
import { ProductNavigation } from '@/utils/models/ProductNavigation'

const normalizeList = (values) =>
  values
    .map((value) => value?.trim())
    .filter(Boolean)
    .filter(
      (value, index, array) =>
        array.findIndex((item) => item.toLowerCase() === value.toLowerCase()) === index,
    )
    .sort((firstValue, secondValue) => firstValue.localeCompare(secondValue))

export async function rebuildProductNavigation(type) {
  if (!type) {
    return null
  }

  const [brands, categories, events] = await Promise.all([
    Product.distinct('brand', { type }),
    Product.distinct('category', { type }),
    Product.distinct('events', { type }),
  ])

  return ProductNavigation.findOneAndUpdate(
    { type },
    {
      type,
      brands: normalizeList(brands),
      categories: normalizeList(categories),
      events: normalizeList(events),
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    },
  )
}

export async function ensureProductNavigation(type) {
  if (!type) {
    return null
  }

  const existingNavigation = await ProductNavigation.findOne({ type }).lean()

  if (existingNavigation) {
    return existingNavigation
  }

  const rebuiltNavigation = await rebuildProductNavigation(type)
  return rebuiltNavigation?.toObject ? rebuiltNavigation.toObject() : rebuiltNavigation
}
