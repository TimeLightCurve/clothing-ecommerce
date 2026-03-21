'use client'

import formatToFa from '@/utils/formatNumber'
import axios from 'axios'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

const TYPE_LABELS = {
  men: 'مردانه',
  women: 'زنانه',
  kid: 'بچه‌گانه',
}

function RowSlider({ title, products }) {
  const scrollRef = useRef(null)

  if (!products || products.length === 0) return null

  const scroll = (direction) => {
    if (!scrollRef.current) return
    const amount = direction === 'next' ? -300 : 300
    scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' })
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4 px-4">
        <h3 className="text-lg font-bold font-nian tracking-wide text-stone-700">{title}</h3>
        <div className="flex gap-2">
          <button
            onClick={() => scroll('prev')}
            className="p-1.5 border border-stone-300 text-stone-500 hover:text-stone-900 hover:border-stone-900 transition"
            aria-label="قبلی"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => scroll('next')}
            className="p-1.5 border border-stone-300 text-stone-500 hover:text-stone-900 hover:border-stone-900 transition"
            aria-label="بعدی"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      </div>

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
            className="flex-shrink-0 w-[360px] group"
          >
            <div className="relative h-[450px] w-full overflow-hidden bg-gray-100">
              <Image
                src={product.displayImage || product.images?.[0] || '/placeholder.jpg'}
                alt={product.name || 'محصول'}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="mt-2 font-nian px-1">
              <h4 className="text-sm font-medium text-gray-800 truncate">{product.name}</h4>
              <p className="text-sm font-semibold text-gray-700 mt-0.5">
                {formatToFa(product.price)} تومان
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default function NewInSection() {
  const [data, setData] = useState({ men: [], women: [], kid: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchNewIn = async () => {
      try {
        const res = await axios.get('/api/products/new-in')
        setData(res.data)
      } catch (err) {
        console.error('Failed to fetch new-in products:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchNewIn()
  }, [])

  const hasProducts = data.men.length > 0 || data.women.length > 0 || data.kid.length > 0

  if (loading || !hasProducts) return null

  return (
    <section className="w-full py-12 bg-white">
      <div className="">
        <h2 className="text-3xl font-bold font-nian text-center text-stone-900 mb-10">
          جدیدترین‌ها
        </h2>
        <div className="space-y-10">
          {['men', 'women', 'kid'].map(
            (type) =>
              data[type].length > 0 && (
                <RowSlider
                  key={type}
                  title={TYPE_LABELS[type]}
                  products={data[type]}
                />
              ),
          )}
        </div>
      </div>
    </section>
  )
}
