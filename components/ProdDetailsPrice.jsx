import formatToFa from '@/utils/formatNumber'
import { Heart, ShoppingCart } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

const ProdDetailsPrice = ({
  product,
  colorVariants,
  averageRating,
  allReviews,
  isInWishlist,
  handleAddToCart,
  toggleWishlist,
  selectedSize,
  setSelectedSize,
}) => {
  const availableSizes = product.sizes || []
  const hasStructuredStock = availableSizes.length > 0
  const isSelectedSizeInStock = availableSizes.find((size) => size.label === selectedSize)?.inStock

  return (
    <div className="w-full px-6 pb-8 pt-8 md:px-36 xl:px-64 md:pt-10 font-nian">
      <div className="  pb-2">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h1 className="max-w-xl text-xl font-black uppercase leading-tight tracking-tight text-stone-900 md:text-[1.75rem]">
              {product.name}
            </h1>
            <div className="mt-2 flex w-full items-center gap-3 text-stone-900">
              <p
                dir="rtl"
                className="text-4xl font-semibold font-nian"
              >
                {' '}
                {formatToFa(product.price)}
                <span className="text-sm font-nian text-stone-500">تومان </span>
              </p>
              {product.originalPrice && product.originalPrice > product.price ? (
                <p className="text-base font-nian text-stone-400 line-through">
                  {formatToFa(product.originalPrice)}
                  <span className="text-sm font-nian text-stone-500">تومان </span>
                </p>
              ) : null}
            </div>
          </div>

          <button
            onClick={toggleWishlist}
            className="rounded-full border border-stone-200 p-3 text-stone-900 transition hover:border-stone-900"
            aria-label="Toggle wishlist"
          >
            <Heart className={`h-5 w-5 ${isInWishlist ? 'fill-current' : ''}`} />
          </button>
        </div>

        {colorVariants.length > 1 ? (
          <div className="mt-8">
            <p className="text-sm tracking-wide text-stone-500">
              رنگ: <span className="text-stone-900">{product.colorName}</span>
            </p>
            <div className="mt-4 flex w-fit gap-0 border border-stone-200">
              {colorVariants.map((variant) => {
                const isActive = variant._id === product._id
                const previewImage = variant.displayImage || variant.images?.[0]

                return (
                  <Link
                    key={variant._id}
                    href={`/product/${variant._id}`}
                    className={`relative block h-36 w-28 border-r border-stone-200 last:border-r-0 ${
                      isActive ? 'ring-1 ring-inset ring-stone-900' : ''
                    }`}
                    aria-label={`Select ${variant.colorName}`}
                  >
                    {previewImage ? (
                      <Image
                        src={previewImage}
                        alt={variant.colorName || variant.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center px-2 text-xs uppercase text-stone-500">
                        {variant.colorName}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ) : product.colorName ? (
          <div className="mt-8">
            <p className="text-sm tracking-wide text-stone-500">
              رنگ: <span className="text-stone-900">{product.colorName}</span>
            </p>
          </div>
        ) : null}

        {availableSizes.length > 0 ? (
          <div className="mt-10">
            <div className="mb-4 flex items-center justify-between gap-4">
              <p className="text-sm tracking-wide text-stone-500">سایز</p>
              <button
                type="button"
                className="text-sm tracking-wide text-stone-700 underline underline-offset-4"
              >
                راهنمای سایز
              </button>
            </div>

            <div className="flex w-fit border border-stone-200">
              {availableSizes.map((size) => {
                const isActive = selectedSize === size.label

                return (
                  <button
                    key={size.label}
                    type="button"
                    onClick={() => setSelectedSize(size.label)}
                    disabled={!size.inStock}
                    className={`flex h-12 min-w-[5rem] items-center justify-center border-r border-b border-stone-200 px-6 text-sm uppercase tracking-wide last:border-r-0 md:min-w-[5.5rem] ${
                      !size.inStock
                        ? 'cursor-not-allowed bg-stone-50 text-stone-300 line-through'
                        : isActive
                          ? 'bg-stone-900 text-white'
                          : 'bg-white text-stone-900 hover:bg-stone-50'
                    }`}
                  >
                    {size.label}
                  </button>
                )
              })}
            </div>

            <p className="mt-3 text-sm text-stone-500">
              {hasStructuredStock
                ? isSelectedSizeInStock
                  ? 'سایز انتخابی موجود است.'
                  : 'سایز انتخابی در حال حاضر ناموجود است.'
                : 'سایز مورد نظر خود را انتخاب کنید.'}
            </p>
          </div>
        ) : null}

        <div className="mt-8 space-y-3 border-t border-stone-200 pt-6 text-sm text-stone-700">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-stone-900" />
            <div>
              <p className="font-medium tracking-wide text-stone-900">ارسال</p>
              <p className="text-stone-500">برای بررسی موجودی سایز را انتخاب کنید</p>
            </div>
          </div>
          <div className="flex items-center gap-2 opacity-75">
            <span className="h-2.5 w-2.5 rounded-full border border-stone-500" />
            <div>
              <p className="font-medium tracking-wide text-stone-900">دریافت رایگان از فروشگاه</p>
              <p className="text-stone-500">برای بررسی موجودی سایز و فروشگاه را انتخاب کنید</p>
            </div>
          </div>
        </div>

        <div className="mt-10">
          <button
            onClick={handleAddToCart}
            disabled={hasStructuredStock && !isSelectedSizeInStock}
            className="flex w-full items-center justify-center gap-2 bg-black px-6 py-4 text-sm font-medium uppercase tracking-[0.18em] text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            <ShoppingCart className="h-5 w-5" />

            <span className=' tracking-widest text-lg'>افزودن به سبد خرید</span>
          </button>
        </div>

        {/* <div className="mt-8 border-t border-stone-200 pt-6 text-sm leading-7 text-stone-600">
          <p>{product.description}</p>
        </div> */}

        {/* <div className="mt-8 flex flex-wrap gap-4 text-xs sm:text-sm text-stone-600">
          <div className="flex items-center text-xs sm:text-base">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
              </svg>
              <span className="ml-1 text-stone-600">
                {averageRating.toFixed(1)} ({allReviews ? allReviews.length : 0}{" "}
                reviews)
              </span>
            </div>
            <div className="flex items-center text-xs sm:text-base">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M5 13l4 4L19 7"
                ></path>
              </svg>
              <span className="ml-1 text-stone-600">
                Verified Product
              </span>
            </div>
          </div> */}
      </div>
    </div>
  )
}

export default ProdDetailsPrice
