import useCartStore from '@/store/cartStore'
import formatToFa from '@/utils/formatNumber'
import axios from 'axios'
import { Heart, Plus, X } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'

const getDefaultSizeLabel = (sizes = []) => {
  const inStockSize = sizes.find((size) => size.inStock)
  return inStockSize?.label || sizes[0]?.label || ''
}

const getVariantSizes = (variant, fallbackProduct) => {
  const variantSizes = Array.isArray(variant?.sizes) ? variant.sizes : []
  if (variantSizes.length > 0) {
    return variantSizes
  }

  return Array.isArray(fallbackProduct?.sizes) ? fallbackProduct.sizes : []
}

export default function ProductCard({ product, onWishlistUpdate }) {
  const [isHovered, setIsHovered] = useState(false)
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false)
  const [wishlistItems, setWishlistItems] = useState([])
  const [colorVariants, setColorVariants] = useState(product.baseSlug ? [] : [product])
  const [selectedColorVariant, setSelectedColorVariant] = useState(
    product.baseSlug ? null : product,
  )
  const [selectedSize, setSelectedSize] = useState(getDefaultSizeLabel(product.sizes || []))
  const [isLoadingVariants, setIsLoadingVariants] = useState(false)

  const { data: session } = useSession()
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    const checkWishlistStatus = async () => {
      if (session) {
        try {
          const response = await axios.get('/api/wishlistAll')
          setWishlistItems(response.data.items)
        } catch (error) {
          console.log(error)
        }
      }
    }

    checkWishlistStatus()
  }, [session])

  useEffect(() => {
    setColorVariants(product.baseSlug ? [] : [product])
    setSelectedColorVariant(product.baseSlug ? null : product)
    setSelectedSize(getDefaultSizeLabel(product.sizes || []))
    setIsQuickAddOpen(false)
    setIsLoadingVariants(false)
  }, [product])

  useEffect(() => {
    if (!isQuickAddOpen || !product.baseSlug || colorVariants.length > 0) {
      return
    }

    const loadVariants = async () => {
      try {
        setIsLoadingVariants(true)
        const response = await axios.get(
          `/api/products/variants?baseSlug=${encodeURIComponent(product.baseSlug)}`,
        )
        const variants = response.data.variants || []
        setColorVariants(variants.length > 0 ? variants : [product])
      } catch (error) {
        console.log(error)
        setColorVariants([product])
      } finally {
        setIsLoadingVariants(false)
      }
    }

    loadVariants()
  }, [colorVariants.length, isQuickAddOpen, product])

  useEffect(() => {
    if (!isQuickAddOpen) {
      return
    }

    if (colorVariants.length === 1) {
      setSelectedColorVariant(colorVariants[0])
      setSelectedSize(getDefaultSizeLabel(getVariantSizes(colorVariants[0], product)))
      return
    }

    if (colorVariants.length > 1) {
      setSelectedColorVariant((current) => {
        if (current && colorVariants.some((variant) => variant._id === current._id)) {
          return current
        }
        return null
      })
    }
  }, [colorVariants, isQuickAddOpen])

  useEffect(() => {
    if (!isQuickAddOpen) {
      return
    }

    const activeProduct = selectedColorVariant || product
    const activeSizes = getVariantSizes(activeProduct, product)
    const defaultSize = getDefaultSizeLabel(activeSizes)

    setSelectedSize((currentSize) => {
      if (currentSize && activeSizes.some((size) => size.label === currentSize)) {
        return currentSize
      }
      return defaultSize
    })
  }, [isQuickAddOpen, product, selectedColorVariant])

  const isInWishlist = useMemo(() => {
    return wishlistItems.some((item) => item._id === product._id)
  }, [wishlistItems, product._id])

  const activeProduct = selectedColorVariant || product
  const availableSizes = getVariantSizes(activeProduct, product)
  const requiresColorSelection = colorVariants.length > 1
  const selectedSizeInStock = availableSizes.find((size) => size.label === selectedSize)?.inStock
  const primaryImage = product.displayImage || product.images?.[0] || '/placeholder.jpg'
  const hoverImage =
    product.images?.[1] || product.images?.[0] || product.displayImage || '/placeholder.jpg'
  const canAddToCart =
    !isLoadingVariants &&
    (!requiresColorSelection || selectedColorVariant) &&
    (!availableSizes.length || (selectedSize && selectedSizeInStock))

  const openQuickAddModal = () => {
    setIsQuickAddOpen(true)
  }

  const closeQuickAddModal = () => {
    setIsQuickAddOpen(false)
  }

  const handleAddToCart = () => {
    if (!canAddToCart) {
      return
    }

    const selectedPrice = activeProduct.price ?? product.price
    const selectedOriginalPrice = activeProduct.originalPrice ?? product.originalPrice

    addItem({
      ...activeProduct,
      price: selectedPrice,
      originalPrice: selectedOriginalPrice,
      selectedColor: activeProduct.colorName || activeProduct.color || '',
      selectedSize,
    })
    toast.success('محصول به سبد خرید اضافه شد')
    closeQuickAddModal()
  }

  const toggleWishlist = async (e) => {
    e.preventDefault()
    e.stopPropagation()

    if (!session) {
      return
    }

    try {
      if (isInWishlist) {
        await axios.delete('/api/wishlist', {
          data: { productId: product._id },
        })
        setWishlistItems((prevItems) => prevItems.filter((item) => item._id !== product._id))
        toast.success('از علاقه‌مندی‌ها حذف شد')
      } else {
        await axios.put('/api/wishlist', { productId: product._id })
        setWishlistItems((prevItems) => [...prevItems, product])
        toast.success('به علاقه‌مندی‌ها اضافه شد')
      }

      if (onWishlistUpdate) {
        onWishlistUpdate()
      }
    } catch (error) {
      console.log(error)
      toast.error('مشکلی در علاقه‌مندی‌ها رخ داد')
    }
  }

  return (
    <>
      <div
        className="group relative flex flex-col overflow-hidden bg-white"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative sm:h-[22rem] lg:h-[32rem] h-[26rem] w-full">
          <Link
            href={`/product/${product._id}`}
            className="block h-full w-full"
          >
            <Image
              src={primaryImage}
              alt={product.name}
              fill
              className="object-cover transition-opacity duration-800 ease-in-out group-hover:opacity-0"
              priority={true}
            />
            <Image
              src={hoverImage}
              alt={`${product.name} hover`}
              fill
              className="object-cover opacity-0 transition-all duration-500 ease-in-out group-hover:opacity-100 group-hover:scale-105"
              priority={true}
            />
          </Link>

          {isHovered && (
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 pb-4 pt-16">
              <button
                type="button"
                onClick={toggleWishlist}
                className="rounded-full bg-white p-2 shadow-sm transition-colors duration-200 hover:bg-gray-200 hover:text-white"
                aria-label="Toggle wishlist"
              >
                <Heart
                  className={`h-6 w-6 ${isInWishlist ? 'fill-current text-red-500' : 'text-black'}`}
                />
              </button>
              <button
                type="button"
                onClick={openQuickAddModal}
                className="rounded-full bg-white p-2 shadow-sm transition-colors duration-200 hover:bg-gray-200 hover:text-white"
                aria-label="Quick add to cart"
              >
                <Plus className="h-6 w-6 text-black" />
              </button>
            </div>
          )}
        </div>

        <div className="p-4 font-nian">
          <Link
            href={`/product/${product._id}`}
            className="block"
          >
            <h2 className="truncate text-lg md:text-base font-medium text-gray-800/80">{product.name}</h2>
            <div className="mt-0 flex items-center justify-between font-nian">
              <p className="flex items-end gap-2 text-lg md:text-base font-semibold text-gray-900/70">
                <span className="font-nian text-2xl md:text-xl">{formatToFa(product.price)}</span>
                تومان
              </p>
            </div>
          </Link>
        </div>
      </div>

      {isQuickAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          dir="rtl"
          onClick={closeQuickAddModal}
        >
          <div
            className="w-full max-w-xl rounded-3xl border border-black/10 bg-white p-6 font-nian shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl font-black text-black">انتخاب رنگ و سایز</h3>
                <p className="mt-2 text-sm text-black/60">
                  قبل از افزودن به سبد خرید، گزینه‌ها را انتخاب کنید.
                </p>
              </div>
              <button
                type="button"
                onClick={closeQuickAddModal}
                className="rounded-full border border-black/10 p-2 text-black/60 transition-colors hover:bg-black/5 hover:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-6 flex items-start gap-4 rounded-2xl border border-black/10 bg-gray-50 p-4">
              <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-white">
                <Image
                  src={
                    activeProduct.displayImage || activeProduct.images?.[0] || '/placeholder.jpg'
                  }
                  alt={activeProduct.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1 text-right">
                <p className="truncate text-lg font-bold text-black">{product.name}</p>
                <p className="mt-1 text-sm text-black/60">
                  {formatToFa(activeProduct.price ?? product.price)} تومان
                </p>
              </div>
            </div>

            {isLoadingVariants ? (
              <p className="py-8 text-center text-black/50">در حال بارگذاری رنگ‌ها...</p>
            ) : null}

            {requiresColorSelection ? (
              <div className="mb-6">
                <p className="mb-3 text-sm font-semibold text-black">رنگ</p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {colorVariants.map((variant) => {
                    const isActive = selectedColorVariant?._id === variant._id
                    const previewImage = variant.displayImage || variant.images?.[0]
                    const variantSizes = getVariantSizes(variant, product)

                    return (
                      <button
                        key={variant._id}
                        type="button"
                        onClick={() => {
                          setSelectedColorVariant(variant)
                          setSelectedSize(getDefaultSizeLabel(variantSizes))
                        }}
                        className={`overflow-hidden rounded-2xl border p-2 text-right transition-colors ${
                          isActive
                            ? 'border-black bg-black text-white'
                            : 'border-black/10 bg-white text-black hover:bg-black/5'
                        }`}
                      >
                        <div className="relative mb-2 h-24 w-full overflow-hidden rounded-xl border border-black/10 bg-gray-100">
                          {previewImage ? (
                            <Image
                              src={previewImage}
                              alt={variant.colorName || variant.name}
                              fill
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <p className="truncate text-sm font-semibold">
                          {variant.colorName || 'رنگ نامشخص'}
                        </p>
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="mb-6 rounded-2xl border border-black/10 bg-gray-50 p-4 text-sm text-black/70">
                رنگ محصول:{' '}
                <span className="font-semibold text-black">
                  {activeProduct.colorName || 'نامشخص'}
                </span>
              </div>
            )}

            <div className="mb-2">
              <p className="mb-3 text-sm font-semibold text-black">سایز</p>
              <div className="flex flex-wrap gap-3">
                {availableSizes.map((size) => {
                  const isActive = selectedSize === size.label

                  return (
                    <button
                      key={size.label}
                      type="button"
                      disabled={!size.inStock}
                      onClick={() => setSelectedSize(size.label)}
                      className={`flex min-w-[4.5rem] items-center justify-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                        !size.inStock
                          ? 'cursor-not-allowed border-black/10 text-black/25 line-through'
                          : isActive
                            ? 'border-black bg-black text-white'
                            : 'border-black/10 bg-white text-black hover:bg-black/5'
                      }`}
                    >
                      {size.label}
                    </button>
                  )
                })}
              </div>
              <p className="mt-3 text-sm text-black/50">
                {selectedSize && selectedSizeInStock
                  ? 'سایز انتخاب شده موجود است.'
                  : 'سایز مناسب را انتخاب کنید.'}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeQuickAddModal}
                className="rounded-full border border-black/10 bg-white px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-black/5"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!canAddToCart}
                className="rounded-full bg-black px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-black/80 disabled:cursor-not-allowed disabled:bg-black/25"
              >
                افزودن به سبد خرید
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
