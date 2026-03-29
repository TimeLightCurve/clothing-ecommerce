'use client'

import LoadingErrorComponent from '@/components/Loader/LoadingErrorComponent'
import ProductGrid from '@/components/products/ProductGrid'
import axios from 'axios'
import { useSession } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

const ITEMS_PER_PAGE = 12

function safeDecodeCategory(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function normalizeTaxonomyValue(value) {
  return String(value || '')
    .replace(/\s+/g, '')
    .toLowerCase()
}

function isPersianText(value) {
  return /[\u0600-\u06FF\u0750-\u077F]/.test(value)
}

export default function CategoryPage({ params }) {
  const { category } = params
  const searchParams = useSearchParams()
  const type = searchParams.get('type') || ''
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [wishlist, setWishlist] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const { data: session } = useSession()
  const requestedCategory = safeDecodeCategory(category)
  const categoryTitle =
    products
      .flatMap((product) =>
        Array.isArray(product.category) ? product.category : [product.category],
      )
      .find((item) => normalizeTaxonomyValue(item) === normalizeTaxonomyValue(requestedCategory)) ||
    requestedCategory
  const titleAlignmentClass = isPersianText(categoryTitle)
    ? 'text-start font-nian ios-persian-title'
    : 'text-end font-poppins uppercase'

  const brandOptions = [
    ...new Set(
      products.flatMap((product) =>
        Array.isArray(product.brand) ? product.brand : [product.brand],
      ),
    ),
  ]
    .map((item) => item?.trim())
    .filter(Boolean)
    .sort((firstItem, secondItem) => firstItem.localeCompare(secondItem, 'fa'))
    .map((item) => ({
      label: item,
      value: item.toLowerCase(),
    }))

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const res = await axios.get(`/api/products/category/${category}`, {
          params: {
            ...(type ? { type } : {}),
            page: currentPage,
            limit: ITEMS_PER_PAGE,
          },
        })
        if (res.data.products) {
          setProducts(res.data.products)
          setTotalPages(res.data.totalPages)
        } else {
          setProducts(res.data)
          setTotalPages(1)
        }
      } catch (error) {
        console.log(error)
        setError('Error loading products', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [category, type, currentPage])

  useEffect(() => {
    setCurrentPage(1)
  }, [category, type])

  useEffect(() => {
    const fetchWishlist = async () => {
      if (session) {
        try {
          const res = await axios.get('/api/wishlist')
          if (Array.isArray(res.data.items)) {
            setWishlist(res.data.items.map((item) => item._id))
          }
        } catch (error) {
          console.log(error)
        }
      }
    }

    fetchWishlist()
  }, [session])

  const handleWishlistUpdate = (productId, isAdding) => {
    if (isAdding) {
      setWishlist([...wishlist, productId])
    } else {
      setWishlist(wishlist.filter((id) => id !== productId))
    }
  }

  if (loading || error) {
    return (
      <LoadingErrorComponent
        loading={loading}
        error={error}
      />
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow px-4 py-20 md:py-8">
        <h1 className={`text-5xl ${titleAlignmentClass} font-black text-slate-700 mb-4 mx-4`}>
          {categoryTitle}
        </h1>
        <ProductGrid
          products={products}
          wishlist={wishlist}
          onWishlistUpdate={handleWishlistUpdate}
          serverPage={currentPage}
          serverTotalPages={totalPages}
          onPageChange={setCurrentPage}
          mobileCollectionOptions={brandOptions}
          mobileCollectionField="brand"
          mobileCollectionAllLabel="همه برندها"
        />
      </main>
    </div>
  )
}
