'use client'

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSwipeable } from 'react-swipeable'

const ProductImageGallery = ({ product, images: galleryImages }) => {
  const images = galleryImages?.length ? galleryImages : product?.images || []
  const [activeImageIndex, setActiveImageIndex] = useState(null)
  const [activeMobileImageIndex, setActiveMobileImageIndex] = useState(0)
  const mobileSliderRef = useRef(null)
  const mobileSlideRefs = useRef([])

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

  const scrollMobileImageIntoView = (index) => {
    const slider = mobileSliderRef.current
    if (!slider) {
      return
    }

    const slide = mobileSlideRefs.current[index]
    if (!slide) {
      return
    }

    slider.scrollTo({
      left: slide.offsetLeft,
      behavior: 'smooth',
    })
  }

  const showNextImage = () => {
    if (!images.length) {
      return
    }

    setActiveImageIndex((currentIndex) =>
      currentIndex === images.length - 1 ? 0 : currentIndex + 1,
    )
  }

  const showPrevImage = () => {
    if (!images.length) {
      return
    }

    setActiveImageIndex((currentIndex) =>
      currentIndex === 0 ? images.length - 1 : currentIndex - 1,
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

  useEffect(() => {
    const slider = mobileSliderRef.current
    const slides = mobileSlideRefs.current

    if (!slider || !slides.length) {
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (firstEntry, secondEntry) =>
              secondEntry.intersectionRatio - firstEntry.intersectionRatio,
          )[0]

        if (!visibleEntry) {
          return
        }

        const nextIndex = Number(visibleEntry.target.getAttribute('data-index'))
        if (!Number.isNaN(nextIndex)) {
          setActiveMobileImageIndex(nextIndex)
        }
      },
      {
        root: slider,
        threshold: [0.5, 0.6, 0.75],
      },
    )

    slides.forEach((slide) => {
      if (slide) {
        observer.observe(slide)
      }
    })

    return () => {
      observer.disconnect()
    }
  }, [images.length])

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
        <div className="md:hidden">
          <div className="relative">
            <div
              ref={mobileSliderRef}
              className="flex w-full snap-x snap-mandatory overflow-x-auto scroll-smooth"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              <style jsx>{`
                div::-webkit-scrollbar {
                  display: none;
                }
              `}</style>
              {images.map((image, index) => (
                <button
                  key={`mobile-image-${index}`}
                  type="button"
                  ref={(node) => {
                    mobileSlideRefs.current[index] = node
                  }}
                  data-index={index}
                  onClick={() => openLightbox(index)}
                  className="relative h-[34rem] w-full flex-shrink-0 snap-start overflow-hidden bg-stone-100 focus:outline-none"
                >
                  <Image
                    src={image}
                    alt={`${product.name} image ${index + 1}`}
                    fill
                    sizes="100vw"
                    className="object-cover object-[center_10%]"
                  />
                </button>
              ))}
            </div>

            <div className="absolute bottom-3 left-2 z-10 flex gap-1.5  px-2 py-2 ">
              {images.map((_, index) => {
                const isActive = activeMobileImageIndex === index

                return (
                  <button
                    key={`mobile-index-${index}`}
                    type="button"
                    onClick={() => {
                      setActiveMobileImageIndex(index)
                      scrollMobileImageIntoView(index)
                    }}
                    className={`h-2.5 w-2.5  border transition-all duration-300 ${
                      isActive ? 'border-black bg-black' : 'border-black bg-white/30'
                    }`}
                    aria-label={`Go to image ${index + 1}`}
                  />
                )
              })}
            </div>
          </div>
        </div>

        <div className="hidden space-y-0 md:block md:space-y-0">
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
                  className="group relative block w-full min-h-[22rem] overflow-hidden bg-stone-100 text-left focus:outline-none focus:ring-2 focus:ring-stone-900 focus:ring-offset-4 md:min-h-[84rem]"
                >
                  <Image
                    src={featuredImage}
                    alt={`${product.name} image ${groupStartIndex + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 42vw"
                    className="object-cover transition duration-500 object-[center_10%]"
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
                        className="group relative block w-full min-h-[14rem] overflow-hidden bg-stone-100 text-left focus:outline-none focus:ring-2 focus:ring-stone-900 focus:ring-offset-4 md:min-h-[44rem]"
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
        <div className="fixed inset-0 z-50 bg-white">
          <div
            className="absolute inset-0"
            onClick={closeLightbox}
          />

          <div
            className="relative flex h-full items-center justify-center px-2 py-4 sm:px-8 md:px-16"
            {...swipeHandlers}
          >
            <button
              type="button"
              onClick={closeLightbox}
              className="absolute right-4 top-4 z-20 rounded-full bg-white/10 p-3 text-black transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/70 sm:right-6 sm:top-6"
              aria-label="Close image viewer"
            >
              <X className="h-7 w-7" />
            </button>

            <div className="relative flex h-full w-full max-w-7xl items-center justify-center px-2 sm:px-16 md:px-24">
              <button
                type="button"
                onClick={showPrevImage}
                className="hidden md:flex absolute left-0 z-20 bg-white p-3 text-black transition hover:bg-white/22 focus:outline-none focus:ring-2 focus:ring-white/70"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-7 w-7" />
              </button>

              <div className="relative h-full w-full overflow-hidden bg-white">
                <div
                  className="flex flex-row-reverse h-full transition-transform duration-300 ease-out"
                  style={{ transform: `translateX(-${activeImageIndex * 100}%)` }}
                >
                  {images.map((image, index) => (
                    <div
                      key={`lightbox-image-${index}`}
                      className="relative h-full w-full shrink-0"
                    >
                      <Image
                        src={image}
                        alt={`${product.name} image ${index + 1}`}
                        fill
                        sizes="(max-width: 768px) calc(100vw - 2rem), (max-width: 1024px) calc(100vw - 6rem), calc(100vw - 14rem)"
                        className="object-contain"
                        priority={index === activeImageIndex}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={showNextImage}
                className="hidden md:flex absolute right-0 z-20  bg-white p-3 text-black transition hover:bg-white/22 focus:outline-none focus:ring-2 focus:ring-white/70"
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
