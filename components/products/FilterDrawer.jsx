'use client'

import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const SORT_OPTIONS = [
  { label: 'LOW TO HIGH', value: 'lowToHigh', faLabel: 'کم به زیاد' },
  { label: 'HIGH TO LOW', value: 'highToLow', faLabel: 'زیاد به کم' },
  { label: 'NEW', value: 'newest', faLabel: 'جدیدترین' },
]

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

const COLOR_OPTIONS = [
  { name: 'BEIGE', faName: 'بژ', hex: '#c8ad7f' },
  { name: 'BLACK', faName: 'سیاه', hex: '#222222' },
  { name: 'BLUE', faName: 'آبی', hex: '#3b82f6' },
  { name: 'BROWN', faName: 'قهوه‌ای', hex: '#7b5b3a' },
  { name: 'BURGUNDY', faName: 'بورگاندی', hex: '#800020' },
  { name: 'GREEN', faName: 'سبز', hex: '#22c55e' },
  { name: 'GREY', faName: 'خاکستری', hex: '#9ca3af' },
  { name: 'NAVY', faName: 'سرمه‌ای', hex: '#1e3a5f' },
  { name: 'ORANGE', faName: 'نارنجی', hex: '#f97316' },
  { name: 'PINK', faName: 'صورتی', hex: '#ec4899' },
  { name: 'RED', faName: 'قرمز', hex: '#ef4444' },
  { name: 'WHITE', faName: 'سفید', hex: '#f5f5f5' },
  { name: 'YELLOW', faName: 'زرد', hex: '#eab308' },
]

export default function FilterDrawer({ isOpen, onClose, onApply, products, currentSort }) {
  const priceRange = products.length
    ? {
        min: Math.floor(Math.min(...products.map((p) => p.price))),
        max: Math.ceil(Math.max(...products.map((p) => p.price))),
      }
    : { min: 0, max: 1000 }

  const [sortOrder, setSortOrder] = useState(currentSort || '')
  const [selectedSizes, setSelectedSizes] = useState([])
  const [selectedColors, setSelectedColors] = useState([])
  const [minPrice, setMinPrice] = useState(priceRange.min)
  const [maxPrice, setMaxPrice] = useState(priceRange.max)
  const drawerRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  useEffect(() => {
    setMinPrice(priceRange.min)
    setMaxPrice(priceRange.max)
  }, [priceRange.min, priceRange.max])

  const toggleSize = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size],
    )
  }

  const toggleColor = (color) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color],
    )
  }

  const handleApply = () => {
    onApply({
      sortOrder,
      selectedSizes,
      selectedColors,
      minPrice,
      maxPrice,
    })
    onClose()
  }

  const handleReset = () => {
    setSortOrder('')
    setSelectedSizes([])
    setSelectedColors([])
    setMinPrice(priceRange.min)
    setMaxPrice(priceRange.max)
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col font-nian bg-white transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Close button */}
        <div className="flex items-center justify-end px-8 pt-6">
          <button
            onClick={onClose}
            className="border border-stone-300 p-2 text-stone-600 transition hover:border-stone-900 hover:text-stone-900"
            aria-label="Close filters"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-8 pb-32">
          {/* |01| SORT BY */}
          <div className="flex flex-row-reverse border-b border-stone-200 py-8">
            <p className="flex flex-row-reverse items-center h-fit w-1/2  font-bold mb-5 text-lg tracking-[0.2em] text-black/70">
              |<span className="mx-1 text-xl">01</span>|
              <span className=" px-1 text-base">مرتب سازی بر اساس</span>
            </p>
            <div className="space-y-3 flex flex-col items-end w-1/2 pr-4">
              {SORT_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setSortOrder(sortOrder === option.value ? '' : option.value)}
                  className={`block text-xl font-medium uppercase tracking-wider transition ${
                    sortOrder === option.value
                      ? 'text-stone-900 underline underline-offset-4'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  {option.faLabel || option.label}
                </button>
              ))}
            </div>
          </div>

          {/* |02| SIZE */}
          <div className="flex flex-row-reverse  border-b border-stone-200 py-8">
            <p className="flex flex-row-reverse items-center h-fit w-1/2  font-bold mb-5 text-lg tracking-[0.2em] text-black/70">
              |<span className="mx-1 text-xl">02</span>|
              <span className=" px-1 text-base">سایز</span>
            </p>
            <div className="space-y-3 flex flex-col items-end w-1/2 pr-4">
              {SIZE_OPTIONS.map((size) => (
                <button
                  key={size}
                  onClick={() => toggleSize(size)}
                  className={`block text-sm font-medium uppercase tracking-wider transition ${
                    selectedSizes.includes(size)
                      ? 'text-stone-900 underline underline-offset-4'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* |03| PRICE */}
          <div className="flex flex-row-reverse border-b border-stone-200 py-8">
            <p className="flex flex-row-reverse w-1/2 h-fit items-center  font-bold mb-5 text-xs tracking-[0.2em] text-black/70">
              |<span className="mx-1 text-xl">03</span>|
              <span className=" px-1 text-base">قیمت</span>
            </p>
            <div className="flex  w-1/2 relative mb-3 h-[2px] bg-stone-200 mt-2">
              <div
                className="absolute top-0 h-[1px] bg-stone-900"
                style={{
                  left: `${((minPrice - priceRange.min) / (priceRange.max - priceRange.min || 1)) * 100}%`,
                  right: `${100 - ((maxPrice - priceRange.min) / (priceRange.max - priceRange.min || 1)) * 100}%`,
                }}
              />
              {/* Min handle */}
              <>
                <input
                  type="range"
                  min={priceRange.min}
                  max={priceRange.max}
                  value={minPrice}
                  onChange={(e) => {
                    const val = Number(e.target.value)
                    if (val <= maxPrice) setMinPrice(val)
                  }}
                  className="price-range-slider absolute inset-0 w-full appearance-none bg-transparent"
                />
                {/* Max handle */}
                <input
                  type="range"
                  min={priceRange.min}
                  max={priceRange.max}
                  value={maxPrice}
                  onChange={(e) => {
                    const val = Number(e.target.value)
                    if (val >= minPrice) setMaxPrice(val)
                  }}
                  className="price-range-slider absolute inset-0 w-full appearance-none bg-transparent"
                />
              </>
              <p className="mt-4 text-base tracking-wide text-stone-600">
                {minPrice} – {maxPrice}
              </p>
            </div>
          </div>

          {/* |04| COLOR */}
          <div className="flex flex-row-reverse  py-8 w-full font-nian">
            <p className="flex flex-row-reverse   mb-5 text-xl font-bold tracking-[0.2em] text-black/70 w-1/2">
              |<span className="mx-1 text-xl">04</span>|<span className=" px-1 text-lg">رنگ</span>
            </p>
            <div className="space-y-3 flex flex-col w-1/2 gap-2">
              {COLOR_OPTIONS.map((color) => (
                <button
                  key={color.name}
                  onClick={() => toggleColor(color.name)}
                  className={`flex items-center gap-8 text-lg font-light font-nian uppercase tracking-wider transition ${
                    selectedColors.includes(color.name)
                      ? 'text-stone-900'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 ${
                      selectedColors.includes(color.name)
                        ? 'ring-2 ring-stone-900 ring-offset-1'
                        : ''
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                  {color.faName}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Fixed bottom buttons */}
        <div className="absolute bottom-0 left-0 right-0 border-t border-stone-200 bg-white px-8 py-6 space-y-3 font-nian ">
          <button
            onClick={handleApply}
            className="w-full border border-stone-900 bg-white py-3.5 text-xl font-medium uppercase tracking-[0.18em] text-stone-900 transition hover:bg-stone-900 hover:text-white"
          >
            تایید
          </button>
          <button
            onClick={handleReset}
            className="w-full py-2 text-xl uppercase tracking-[0.18em] text-stone-400 transition hover:text-stone-900"
          >
            ریست فیلتر ها
          </button>
        </div>
      </div>
    </>
  )
}
