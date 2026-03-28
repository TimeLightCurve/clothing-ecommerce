'use client'

import formatToFa from '@/utils/formatNumber'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRef } from 'react'

export default function ProductSlider({ title, products }) {
  const scrollRef = useRef(null)

  if (!products || products.length === 0) return null

  const scroll = (direction) => {
    if (!scrollRef.current) return
    const amount = direction === 'next' ? -300 : 300
    scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' })
  }

  const getPrimaryImage = (product) =>
    product.displayImage || product.images?.[0] || '/placeholder.jpg'

  const getHoverImage = (product) =>
    product.images?.[1] || product.images?.[0] || product.displayImage || '/placeholder.jpg'

  return (
    <div className="w-full py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 px-4">
        <h2 className="text-xl font-bold font-nian tracking-wide text-stone-800">{title}</h2>
        <div className="flex gap-2">
          <button
            onClick={() => scroll('prev')}
            className="p-2 border border-stone-300 text-stone-500 hover:text-stone-900 hover:border-stone-900 transition"
            aria-label="قبلی"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <button
            onClick={() => scroll('next')}
            className="p-2 border border-stone-300 text-stone-500 hover:text-stone-900 hover:border-stone-900 transition"
            aria-label="بعدی"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Slider */}
      <div
        ref={scrollRef}
        className="flex gap-0 overflow-x-auto px-4"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style jsx>{`
          div::-webkit-scrollbar {
            display: none;
          }
        `}</style>
        {products.map((product) => (
          <Link
            key={product._id}
            href={`/product/${product._id}`}
            className="flex-shrink-0 w-[320px] group"
          >
            <div className="relative h-[420px] w-full overflow-hidden bg-gray-100">
              <Image
                src={getPrimaryImage(product)}
                alt={product.name || 'محصول'}
                fill
                className="object-cover transition-opacity duration-500 ease-in-out group-hover:opacity-0"
              />
              <Image
                src={getHoverImage(product)}
                alt={`${product.name || 'محصول'} hover`}
                fill
                className="object-cover opacity-0 transition-all duration-500 ease-in-out group-hover:opacity-100 group-hover:scale-105"
              />
            </div>
            <div className="mt-3 font-nian">
              <h3 className="text-base font-medium text-gray-800 truncate">{product.name}</h3>
              <p className="text-lg font-semibold text-gray-700 mt-1">
                {formatToFa(product.price)}
                <span className=" text-base">تومان</span>
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
