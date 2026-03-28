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
  const getDefaultSizeLabel = (sizes = []) => {
    const firstInStockSize = sizes.find((size) => size.inStock)
    return firstInStockSize?.label || sizes[0]?.label || null
  }

  const hasMultipleColors = (colorVariants || []).length > 1
  const [selectedColorVariant, setSelectedColorVariant] = useState(product)
  const activeProduct = selectedColorVariant || product
  const availableSizes = useMemo(() => activeProduct.sizes || [], [activeProduct.sizes])
  const [selectedSize, setSelectedSize] = useState(() =>
    getDefaultSizeLabel(activeProduct.sizes || []),
  )

  useEffect(() => {
    setSelectedColorVariant(product)
    setSelectedSize(getDefaultSizeLabel((hasMultipleColors ? product : product)?.sizes || []))
  }, [product, hasMultipleColors])

  useEffect(() => {
    setSelectedSize(getDefaultSizeLabel(activeProduct.sizes || []))
  }, [selectedColorVariant])

  return (
    <div className="flex flex-col w-full px-0 md:max-w-full overflow-x-clip md:overflow-x-visible">
      <div className="flex flex-col w-full md:flex-row bg-white mb-24">
        <ProductImageGallery
          product={activeProduct}
          images={activeProduct.images || []}
        />
        <div className="w-full md:w-1/2 md:self-start md:sticky md:top-14 md:max-h-screen">
          <ProdDetailsPrice
            product={activeProduct}
            colorVariants={colorVariants || []}
            averageRating={averageRating}
            allReviews={allReviews}
            isInWishlist={isInWishlist}
            handleAddToCart={() =>
              handleAddToCart({
                selectedColor: activeProduct.colorName,
                selectedSize,
                selectedProduct: activeProduct,
              })
            }
            toggleWishlist={toggleWishlist}
            selectedSize={selectedSize}
            setSelectedSize={setSelectedSize}
            selectedColorVariant={selectedColorVariant}
            setSelectedColorVariant={setSelectedColorVariant}
          />
          <ProdDetailsList product={activeProduct} />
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
