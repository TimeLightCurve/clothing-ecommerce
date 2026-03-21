'use client'

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'
import { useSwipeable } from 'react-swipeable'

const ProductImageGallery = ({ product, images: galleryImages }) => {
  const images = galleryImages?.length ? galleryImages : product?.images || []
  const [activeImageIndex, setActiveImageIndex] = useState(null)

  const imageGroups = useMemo(() => {
    const groups = []

    for (let index = 0; index < images.length; index += 3) {
      groups.push(images.slice(index, index + 3))
    }

    return groups
  }, [images])

  const openLightbox = (index) => {
    setActiveImageIndex(index)
  }

  const closeLightbox = () => {
    setActiveImageIndex(null)
  }

  const showNextImage = () => {
    if (!images.length) {
      return
    }

    setActiveImageIndex((currentIndex) =>
      currentIndex === images.length - 1 ? 0 : currentIndex + 1
    )
  }

  const showPrevImage = () => {
    if (!images.length) {
      return
    }

    setActiveImageIndex((currentIndex) =>
      currentIndex === 0 ? images.length - 1 : currentIndex - 1
    )
  }

  const swipeHandlers = useSwipeable({
    onSwipedLeft: showNextImage,
    onSwipedRight: showPrevImage,
    preventDefaultTouchmoveEvent: true,
    trackMouse: true,
  })

  useEffect(() => {
    if (activeImageIndex === null) {
      return undefined
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeLightbox()
      }

      if (event.key === 'ArrowRight') {
        showNextImage()
      }

      if (event.key === 'ArrowLeft') {
        showPrevImage()
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeImageIndex, images.length])

  if (!images.length) {
    return (
      <div className="w-full md:w-1/2">
        <div className="flex min-h-[24rem] items-center justify-center border border-stone-200 bg-stone-50 text-sm uppercase tracking-[0.28em] text-stone-500">
          No product images
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="w-full md:w-1/2">
        <div className="space-y-0 md:space-y-0">
          {imageGroups.map((group, groupIndex) => {
            const groupStartIndex = groupIndex * 3
            const featuredImage = group[0]
            const secondaryImages = group.slice(1)

            return (
              <div
                key={`group-${groupStartIndex}`}
                className="space-y-0 md:space-y-0"
              >
                <button
                  type="button"
                  onClick={() => openLightbox(groupStartIndex)}
                  className="group relative block w-full min-h-[22rem] overflow-hidden bg-stone-100 text-left focus:outline-none focus:ring-2 focus:ring-stone-900 focus:ring-offset-4 md:min-h-[74rem]"
                >
                  <Image
                    src={featuredImage}
                    alt={`${product.name} image ${groupStartIndex + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 42vw"
                    className="object-cover transition duration-500"
                  />
                </button>

                <div className="grid grid-cols-2 gap-0 md:gap-0">
                  {secondaryImages.map((image, secondaryIndex) => {
                    const imageIndex = groupStartIndex + secondaryIndex + 1

                    return (
                      <button
                        key={`image-${imageIndex}`}
                        type="button"
                        onClick={() => openLightbox(imageIndex)}
                        className="group relative block w-full min-h-[14rem] overflow-hidden bg-stone-100 text-left focus:outline-none focus:ring-2 focus:ring-stone-900 focus:ring-offset-4 md:min-h-[38rem]"
                      >
                        <Image
                          src={image}
                          alt={`${product.name} image ${imageIndex + 1}`}
                          fill
                          sizes="(max-width: 768px) 50vw, (max-width: 1280px) 25vw, 21vw"
                          className="object-cover transition duration-500"
                        />
                      </button>
                    )
                  })}

                  {secondaryImages.length === 1 ? (
                    <div className="hidden bg-stone-50 md:block" />
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {activeImageIndex !== null ? (
        <div className="fixed inset-0 z-50 bg-black/88 backdrop-blur-sm">
          <div className="absolute inset-0" onClick={closeLightbox} />

          <div
            className="relative flex h-full items-center justify-center px-4 py-12 sm:px-8 md:px-16"
            {...swipeHandlers}
          >
            <button
              type="button"
              onClick={closeLightbox}
              className="absolute right-4 top-4 z-20 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/70 sm:right-6 sm:top-6"
              aria-label="Close image viewer"
            >
              <X className="h-6 w-6" />
            </button>

            <div className="relative flex h-full w-full max-w-7xl items-center justify-center px-12 sm:px-16 md:px-24">
              <button
                type="button"
                onClick={showPrevImage}
                className="absolute left-0 z-20 rounded-full bg-white/12 p-3 text-white transition hover:bg-white/22 focus:outline-none focus:ring-2 focus:ring-white/70"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-7 w-7" />
              </button>

              <div className="relative h-full max-h-[88vh] w-full overflow-hidden bg-white/5 shadow-[0_35px_100px_rgba(0,0,0,0.45)]">
                <Image
                  src={images[activeImageIndex]}
                  alt={`${product.name} image ${activeImageIndex + 1}`}
                  fill
                  sizes="(max-width: 768px) calc(100vw - 2rem), (max-width: 1024px) calc(100vw - 6rem), calc(100vw - 14rem)"
                  className="object-contain"
                  priority
                />
              </div>

              <button
                type="button"
                onClick={showNextImage}
                className="absolute right-0 z-20 rounded-full bg-white/12 p-3 text-white transition hover:bg-white/22 focus:outline-none focus:ring-2 focus:ring-white/70"
                aria-label="Next image"
              >
                <ChevronRight className="h-7 w-7" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}

export default ProductImageGallery
