import { ChevronDown, SlidersHorizontal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import FilterDrawer from './FilterDrawer'
import ProductCard from './ProductCard'

const SORT_OPTIONS = [
  { label: 'پیشنهادی', value: '' },
  { label: 'ارزان ترین', value: 'lowToHigh' },
  { label: 'گران ترین', value: 'highToLow' },
  { label: 'جدیدترین', value: 'newest' },
]

export default function ProductGrid({
  products: initialProducts,
  itemsPerPage = 12,
  serverPage,
  serverTotalPages,
  onPageChange,
  mobileCollectionOptions = [],
  mobileCollectionField,
  mobileCollectionAllLabel = 'همه',
}) {
  const isServerPaginated = typeof onPageChange === 'function' && serverTotalPages > 0
  const [currentPage, setCurrentPage] = useState(1)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [isSortOpen, setIsSortOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedMobileCollection, setSelectedMobileCollection] = useState('all')
  const [filters, setFilters] = useState({
    sortOrder: '',
    selectedSizes: [],
    selectedColors: [],
    minPrice: 0,
    maxPrice: Infinity,
  })

  useEffect(() => {
    setCurrentPage(1)
  }, [initialProducts])

  useEffect(() => {
    setSelectedCategory('all')
  }, [initialProducts])

  useEffect(() => {
    setSelectedMobileCollection('all')
  }, [initialProducts, mobileCollectionField])

  useEffect(() => {
    setIsSortOpen(false)
  }, [initialProducts])

  const categoryOptions = useMemo(() => {
    const categoryMap = new Map()

    initialProducts.forEach((product) => {
      const cats = Array.isArray(product.category) ? product.category : [product.category]
      cats.forEach((rawCategory) => {
        const trimmed = rawCategory?.trim()
        if (!trimmed) return

        const normalizedKey = trimmed.toLowerCase()
        const existingCategory = categoryMap.get(normalizedKey)

        if (existingCategory) {
          existingCategory.count += 1
        } else {
          categoryMap.set(normalizedKey, {
            key: normalizedKey,
            label: trimmed,
            count: 1,
          })
        }
      })
    })

    return Array.from(categoryMap.values()).sort((firstCategory, secondCategory) =>
      firstCategory.label.localeCompare(secondCategory.label),
    )
  }, [initialProducts])

  const filteredProducts = useMemo(() => {
    let result = [...initialProducts]

    if (selectedCategory !== 'all') {
      result = result.filter((product) => {
        const cats = Array.isArray(product.category) ? product.category : [product.category]
        return cats.some((c) => c?.trim().toLowerCase() === selectedCategory)
      })
    }

    if (mobileCollectionField && selectedMobileCollection !== 'all') {
      result = result.filter((product) => {
        const fieldValue = product[mobileCollectionField]
        const values = Array.isArray(fieldValue) ? fieldValue : [fieldValue]

        return values.some((value) => value?.trim().toLowerCase() === selectedMobileCollection)
      })
    }

    // Filter by size
    if (filters.selectedSizes.length > 0) {
      result = result.filter((product) =>
        product.sizes?.some((s) => filters.selectedSizes.includes(s.label?.toUpperCase())),
      )
    }

    // Filter by color
    if (filters.selectedColors.length > 0) {
      result = result.filter((product) => {
        const productColor = (product.color || product.colorName || '').toUpperCase()
        return filters.selectedColors.includes(productColor)
      })
    }

    // Filter by price
    if (filters.minPrice > 0 || filters.maxPrice < Infinity) {
      result = result.filter((p) => p.price >= filters.minPrice && p.price <= filters.maxPrice)
    }

    // Sort
    if (filters.sortOrder === 'lowToHigh') {
      result.sort((a, b) => a.price - b.price)
    } else if (filters.sortOrder === 'highToLow') {
      result.sort((a, b) => b.price - a.price)
    } else if (filters.sortOrder === 'newest') {
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }

    return result
  }, [initialProducts, filters, mobileCollectionField, selectedCategory, selectedMobileCollection])

  const totalPages = isServerPaginated
    ? serverTotalPages
    : Math.ceil(filteredProducts.length / itemsPerPage)
  const activePage = isServerPaginated ? serverPage : currentPage
  const startIndex = (currentPage - 1) * itemsPerPage
  const currentProducts = isServerPaginated
    ? filteredProducts
    : filteredProducts.slice(startIndex, startIndex + itemsPerPage)

  const activeFilterCount =
    (filters.sortOrder ? 1 : 0) +
    filters.selectedSizes.length +
    filters.selectedColors.length +
    (filters.minPrice > 0 || filters.maxPrice < Infinity ? 1 : 0)

  const activeSortLabel =
    SORT_OPTIONS.find((option) => option.value === filters.sortOrder)?.label ||
    SORT_OPTIONS[0].label

  const handleApplyFilters = (newFilters) => {
    setFilters(newFilters)
    setCurrentPage(1)
  }

  const handleSortChange = (sortOrder) => {
    setFilters((currentFilters) => ({
      ...currentFilters,
      sortOrder,
    }))
    setCurrentPage(1)
    setIsSortOpen(false)
  }

  return (
    <div className=" mx-auto px-[1px] py-2 font-nian ">
      <div className="lg:hidden">
        {mobileCollectionOptions.length > 0 ? (
          <div className="hide-scrollbar -mx-4 overflow-x-auto px-4 mb-4">
            <div className="flex w-max min-w-full gap-2">
              <button
                type="button"
                onClick={() => setSelectedMobileCollection('all')}
                className={`whitespace-nowrap border px-3 py-2 text-sm uppercase tracking-wide transition ${
                  selectedMobileCollection === 'all'
                    ? 'border-black bg-black text-white'
                    : 'border-stone-400 bg-white text-stone-700'
                }`}
              >
                {mobileCollectionAllLabel}
              </button>

              {mobileCollectionOptions.map((option, index) => (
                <button
                  key={option.value || `${option.label}-${index}`}
                  type="button"
                  onClick={() => {
                    setSelectedMobileCollection(option.value)
                    setCurrentPage(1)
                  }}
                  className={`whitespace-nowrap border px-3 py-2 text-sm uppercase tracking-wide transition ${
                    selectedMobileCollection === option.value
                      ? 'border-black bg-black text-white'
                      : 'border-stone-400 bg-white text-stone-700'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="sticky top-12 z-30 -mx-[1px] mb-5 border-b border-stone-200 bg-white px-[1px] pb-4 pt-3 shadow-sm lg:hidden">
        <div className="relative flex items-center justify-between text-sm uppercase tracking-wide text-stone-800">
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsSortOpen((current) => !current)}
              className="flex items-center gap-2"
            >
              <span className=" font-black">مرتب سازی</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${isSortOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {isSortOpen ? (
              <div className="absolute right-0 top-full z-20 mt-3 min-w-[11rem] border border-stone-200 bg-white shadow-lg">
                {SORT_OPTIONS.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => handleSortChange(option.value)}
                    className={`block w-full px-4 py-2 text-right font-bold text-lg transition ${
                      filters.sortOrder === option.value
                        ? 'bg-black text-white'
                        : 'text-stone-900 hover:bg-stone-100'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            ) : null}

            <p className="mt-2 text-[14px] uppercase tracking-[0.11em] text-stone-700 font-bold">
              {activeSortLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsFilterOpen(true)}
            className="flex flex-row-reverse items-center gap-2"
          >
            <span className=" text-xl font-black">فیلتر</span>
            <SlidersHorizontal className="h-4 w-4" />
            {activeFilterCount > 0 ? (
              <span className="flex h-5 min-w-[1.25rem] items-center justify-center bg-black px-1 text-[10px] text-white">
                {activeFilterCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[17rem_minmax(0,1fr)] xl:gap-12">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-6 pr-6">
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all')
                  setCurrentPage(1)
                }}
                className={`flex w-full items-center justify-between text-left text-sm uppercase tracking-[0.16em] transition ${
                  selectedCategory === 'all'
                    ? 'text-stone-900'
                    : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                <span className=" flex gap-3 font-nian text-xl items-center">
                  <span className="ml-3 text-stone-400 ">
                    | {String(initialProducts.length).padStart(2, '0')} |
                  </span>
                  همه محصولات
                </span>
                {/* <span className="text-xs text-stone-400">{initialProducts.length}</span> */}
              </button>

              {categoryOptions.map((categoryOption, index) => (
                <button
                  key={categoryOption.key}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(categoryOption.key)
                    setCurrentPage(1)
                  }}
                  className={`flex w-full items-center justify-between text-left text-sm font-nian uppercase tracking-[0.16em] transition ${
                    selectedCategory === categoryOption.key
                      ? 'text-stone-900'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  <span className=" flex gap-3 font-nian text-xl items-center">
                    <span className="ml-3 text-stone-400 ">
                      | {String(index + 1).padStart(2, '0')} |
                    </span>
                    {categoryOption.label}
                  </span>
                  {/* <span className="text-xl text-stone-400">{categoryOption.count}</span> */}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsFilterOpen(true)}
              className="flex items-center gap-2 text-xl ml-3 font-bold font-nian uppercase tracking-[0.18em] text-stone-700 transition hover:text-stone-900"
            >
              {/* <SlidersHorizontal className="h-4 w-4" /> */}
              فیلتر ها
              {activeFilterCount > 0 && (
                <span className="ml-1 flex h-5 w-5 items-center justify-center bg-stone-900 text-[10px] text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </aside>

        <div>
          {/* <div className="mb-6 flex items-center justify-between  border-stone-200 pb-4">
            <p className="text-xs tracking-[0.15em] text-stone-400">
              {filteredProducts.length} PRODUCT{filteredProducts.length !== 1 ? "S" : ""}
            </p>
            <button
              onClick={() => setIsFilterOpen(true)}
              className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-stone-700 transition hover:text-stone-900 lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-1 flex h-5 w-5 items-center justify-center bg-stone-900 text-[10px] text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div> */}

          <div className="grid gap-1 md:gap-6 grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
            {currentProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
              />
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <p className="py-20 text-center text-3xl uppercase tracking-widest text-stone-400">
              {/* No products match your filters */}
              هیچ محصولی با فیلترهای شما مطابقت ندارد
            </p>
          )}

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-1">
              {[...Array(totalPages)].map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    const newPage = index + 1
                    if (isServerPaginated) {
                      onPageChange(newPage)
                    } else {
                      setCurrentPage(newPage)
                    }
                  }}
                  className={`h-9 min-w-[2.25rem] text-sm tracking-wide transition ${
                    activePage === index + 1
                      ? 'bg-stone-900 text-white'
                      : 'bg-white text-stone-500 hover:text-stone-900'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Filter drawer */}
      <FilterDrawer
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        onApply={handleApplyFilters}
        products={initialProducts}
        currentSort={filters.sortOrder}
      />
    </div>
  )
}
