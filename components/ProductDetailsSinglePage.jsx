'use client'

import { useEffect, useMemo, useState } from 'react'
import FAQSection from './FAQSection'
import ProdDetailsList from './ProdDetailsList'
import ProdDetailsPrice from './ProdDetailsPrice'
import ProductImageGallery from './ProductImageGallery'
import ProductSlider from './ProductSlider'

const ProductDetailsSinglePage = ({
  product,
  colorVariants,
  averageRating,
  allReviews,
  isInWishlist,
  handleAddToCart,
  toggleWishlist,
}) => {
  const availableSizes = useMemo(() => product.sizes || [], [product.sizes])
  const [selectedSize, setSelectedSize] = useState(
    availableSizes.find((size) => size.inStock)?.label || availableSizes[0]?.label || null,
  )

  useEffect(() => {
    setSelectedSize(
      availableSizes.find((size) => size.inStock)?.label || availableSizes[0]?.label || null,
    )
  }, [availableSizes])

  return (
    <div className="flex flex-col w-full sm:px-[15rem] md:px-0 py-12 max-w-full">
      <div className="flex flex-col md:flex-row bg-white mb-24">
        <ProductImageGallery
          product={product}
          images={product.images || []}
        />
        <div className="w-full md:w-1/2 md:self-start md:sticky md:top-0 md:max-h-screen md:overflow-y-auto">
          <ProdDetailsPrice
            product={product}
            colorVariants={colorVariants || []}
            averageRating={averageRating}
            allReviews={allReviews}
            isInWishlist={isInWishlist}
            handleAddToCart={() =>
              handleAddToCart({ selectedColor: product.colorName, selectedSize })
            }
            toggleWishlist={toggleWishlist}
            selectedSize={selectedSize}
            setSelectedSize={setSelectedSize}
          />
          <ProdDetailsList product={product} />
        </div>
      </div>

      {/* <GuaranteeSection /> */}
      {/* <ReviewSection productId={product._id.toString()} /> */}

      <ProductSlider
        title="ست کنید با"
        products={product.styleWith}
      />
      <ProductSlider
        title="محصولات مشابه"
        products={product.similarProducts}
      />
      <ProductSlider
        title="دیگران نیز خریده‌اند"
        products={product.alsoBought}
      />

      <FAQSection />
      {/* <FeaturesSection /> */}
    </div>
  )
}

export default ProductDetailsSinglePage
