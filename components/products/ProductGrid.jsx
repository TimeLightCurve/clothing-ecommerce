import { useEffect, useMemo, useState } from 'react'
import FilterDrawer from './FilterDrawer'
import ProductCard from './ProductCard'

export default function ProductGrid({
  products: initialProducts,
  itemsPerPage = 12,
  serverPage,
  serverTotalPages,
  onPageChange,
}) {
  const isServerPaginated = typeof onPageChange === 'function' && serverTotalPages > 0
  const [currentPage, setCurrentPage] = useState(1)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')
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
  }, [initialProducts, filters, selectedCategory])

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

  const handleApplyFilters = (newFilters) => {
    setFilters(newFilters)
    setCurrentPage(1)
  }

  return (
    <div className=" mx-auto px-[1px] py-2 font-nian ">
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

          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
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
