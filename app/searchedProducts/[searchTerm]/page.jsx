'use client'

import LoadingErrorComponent from '@/components/Loader/LoadingErrorComponent'
import ProductGrid from '@/components/products/ProductGrid'
import axios from 'axios'
import { useSession } from 'next-auth/react'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'

const ITEMS_PER_PAGE = 12

export default function SearchedProducts() {
  const { searchTerm } = useParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [wishlist, setWishlist] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const { data: session } = useSession()

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const res = await axios.get(`/api/products/${searchTerm}`, {
          params: { page: currentPage, limit: ITEMS_PER_PAGE },
        })
        if (res.data.products) {
          setProducts(res.data.products)
          setTotalPages(res.data.totalPages)
          setTotal(res.data.total)
        } else {
          setProducts(res.data)
          setTotalPages(1)
          setTotal(res.data.length)
        }
      } catch (error) {
        console.log(error)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [searchTerm, currentPage])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  useEffect(() => {
    const fetchWishlist = async () => {
      if (session) {
        try {
          const res = await axios.get('/api/wishlist')
          if (Array.isArray(res.data.items)) {
            setWishlist(res.data.items.map((item) => item._id))
          } else {
            console.log(error)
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
      <main className="flex-grow container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-700 mb-4 uppercase">
          Search Results for: {searchTerm}
        </h1>
        <p className="mb-6 text-slate-700">Total Products Found: {total}</p>
        <ProductGrid
          products={products}
          wishlist={wishlist}
          onWishlistUpdate={handleWishlistUpdate}
          serverPage={currentPage}
          serverTotalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </main>
    </div>
  )
}
