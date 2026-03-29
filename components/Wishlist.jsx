import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import useCartStore from '@/store/cartStore'
import formatToFa from '@/utils/formatNumber'
import axios from 'axios'
import { Heart, ShoppingCart, Trash } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'

const Wishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(1)
  const addItem = useCartStore((state) => state.addItem)
  const obeserver = useRef()

  const lastItemElementRef = useCallback(
    (node) => {
      if (loading) return
      if (obeserver.current) obeserver.current.disconnect()
      obeserver.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prevPage) => prevPage + 1)
        }
      })
      if (node) obeserver.current.observe(node)
    },
    [loading, hasMore],
  )

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setLoadingMore(true)
        await new Promise((resolve) => setTimeout(resolve, 1500))
        const res = await axios.get(`/api/wishlist?page=${page}&limit=10`)
        if (res.data && Array.isArray(res.data.items)) {
          console.log('wishlist', res.data.items)
          setWishlistItems((prevItem) => {
            const existingIds = new Set(prevItem.map((item) => item._id))
            const newItems = res.data.items.filter((item) => !existingIds.has(item._id))
            return [...prevItem, ...newItems]
          })
          setHasMore(res.data.hasMore)
        }
      } catch (error) {
        console.log(error)
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    }

    fetchWishlist()
  }, [page])

  const removeFromWishlist = async (productId) => {
    try {
      await axios.delete('/api/wishlist', { data: { productId } })
      toast.success('Removed from wishlist')
      setWishlistItems((prevItem) => prevItem.filter((item) => item._id !== productId))
      if (wishlistItems.length <= 10 && hasMore) {
        setPage((prevPage) => prevPage + 1)
      }
    } catch (error) {
      console.log(error)
    }
  }

  const handleAddToCart = (product) => {
    addItem(product)
    toast.success('Added product to cart')
  }

  return (
    <div className="w-full bg-white  overflow-hidden transition-all duration-300 font-nian">
      <CardHeader className="bg-black p-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-white flex items-center">
         لیست علاقه‌مندی‌ها 
        </h2>
      </CardHeader>
      <div className="grid grid-cols-1 md:grid-cols-2 p-4 sm:p-6 space-y-4">
        {wishlistItems.length === 0 && !loading ? (
          <p className="text-center text-gray-500 py-8">هیچی اینجا نیست</p>
        ) : (
          wishlistItems.map((item, index) => (
            <div
              key={item._id}
              ref={index === wishlistItems.length - 1 ? lastItemElementRef : null}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 transition-all duration-300 group animate-fadeIn"
            >
              <div className="flex items-center space-x-4 w-full sm:w-auto mb-4 sm:mb-0">
                <Image
                  height={500}
                  width={500}
                  src={item.displayImage || item.images?.[0] || 'https://via.placeholder.com/100'}
                  alt={item.name}
                  className="w-32 h-32 object-cover ml-4"
                />
                <div className=" flex flex-col w-72 h-32 justify-between ">
                  <Link href={`/product/${item._id}`}>
                    <p className="font-semibold text-lg text-gray-800 hover:text-black transition-colors duration-200 cursor-pointer">
                      {item.name}
                    </p>
                  </Link>
                  <p className="text-sm text-gray-500">
                    {formatToFa(item.price)}
                    <span className="text-xs">تومان</span>
                  </p>

                  <div className="flex space-x-2 w-full sm:w-auto justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 sm:flex-none bg-white text-black border-black hover:bg-red-50 px-4 py-2 rounded-none font-medium transition-all duration-300 focus:outline-none flex items-center justify-center"
                      onClick={() => removeFromWishlist(item._id)}
                    >
                      <Trash className="mr-2 h-4 w-4" />
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      className="flex-1 sm:flex-none bg-black border border-black rounded-none text-white px-4 py-2 font-medium transition-all duration-300 hover:bg-[#3a4063] focus:outline-none flex items-center justify-center"
                      onClick={() => handleAddToCart(item)}
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
        {(loading || loadingMore) && (
          <div className="flex flex-col justify-center items-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-black mb-4"></div>
            <p className="text-gray-600 font-medium">در حال بارگذاری موارد بیشتر، لطفاً صبر کنید...</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Wishlist
