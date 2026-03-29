'use client'
import LoadingErrorComponent from '@/components/Loader/LoadingErrorComponent'
import { Button } from '@/components/ui/button'
import useCartStore from '@/store/cartStore'
import formatToFa from '@/utils/formatNumber'
import axios from 'axios'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useDeferredValue, useEffect, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'

const SORT_OPTIONS = [
  { value: 'newest', label: 'جدیدترین' },
  { value: 'oldest', label: 'قدیمی ترین' },
  { value: 'priceLowToHigh', label: 'ارزان ترین' },
  { value: 'priceHighToLow', label: 'گران ترین' },
  { value: 'nameAsc', label: 'نام از الف تا ی' },
  { value: 'nameDesc', label: 'نام از ی تا الف' },
]

const TYPE_OPTIONS = [
  { value: '', label: 'همه گروه ها' },
  { value: 'men', label: 'مردانه' },
  { value: 'women', label: 'زنانه' },
  { value: 'kid', label: 'کودک' },
]

const EditProductButton = ({ productId }) => {
  const router = useRouter()
  const handleEdit = () => {
    router.push(`/editProduct/${productId}`)
  }
  return (
    <Button
      onClick={handleEdit}
      variant="outline"
      size="icon"
      className=" bg-black hover:bg-gray-100 rounded-none font-nian text-white px-2 text-lg w-fit"
    >
      {/* <Edit className="h-4 w-4 text-white" /> */}
      ویرایش
    </Button>
  )
}

const Products = () => {
  const [products, setProducts] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [wishlist, setWishlist] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')
  const addItem = useCartStore((state) => state.addItem)
  const { data: session } = useSession()
  const router = useRouter()
  const user = session?.user?._id
  const deferredSearchTerm = useDeferredValue(searchTerm)

  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const itemsPerPage = 12

  useEffect(() => {
    if (session) {
      fetchWishlist()
    }
    handleSubmit()
  }, [session, currentPage, deferredSearchTerm, selectedType, sortOrder])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, selectedType, sortOrder])

  const fetchWishlist = async () => {
    if (session) {
      try {
        const res = await axios.get('/api/wishlist')
        if (Array.isArray(res.data.items)) {
          setWishlist(res.data.items.map((item) => item._id))
        } else {
          console.log('Unexcpected error or format data: ', res.data)
        }
      } catch (error) {
        toast.error('Error fetching wishlist')
        console.log(error)
      }
    }
  }

  const handleFeature = async (productId) => {
    try {
      const res = await axios.put(`/api/product/featured/${productId}`)
      toast.success('Successfully updated featured product')
      handleSubmit()
    } catch (error) {
      toast.error('Error updating featured product')
      console.log(error)
    }
  }

  const handleSubmit = async () => {
    if (isSearching) {
      return
    }
    setIsSearching(true)
    setLoading(true)
    setError(null)
    try {
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        ...(deferredSearchTerm.trim() ? { q: deferredSearchTerm.trim() } : {}),
        ...(selectedType ? { type: selectedType } : {}),
        ...(sortOrder ? { sort: sortOrder } : {}),
      }

      const res = session?.user?.admin
        ? await axios.get(`/api/products/allProducts`, {
            params,
          })
        : await axios.get(`/api/products/seller`, {
            params: {
              ...params,
              user,
            },
          })
      if (res.status === 200 || res.status === 201) {
        setProducts(Array.isArray(res.data.products) ? res.data.products : [])
        setTotalPages(
          res.data.totalPages || Math.max(1, Math.ceil((res.data.total || 0) / itemsPerPage)),
        )
      }
    } catch (error) {
      if (error.response?.status !== 404) {
        setError('Failed to load products, please try again in a few seconds!')
        toast.error('Failed to load products, please try again in a few seconds!')
      }
    } finally {
      setIsSearching(false)
      setLoading(false)
    }
  }

  const toggleWishlist = async (productId) => {
    if (!session) {
      router.push('/login')
      return
    }
    try {
      if (wishlist.includes(productId)) {
        await axios.delete('/api/wishlist', {
          data: { productId },
        })
        setWishlist(wishlist.filter((id) => id !== productId))
        toast.success('Removed Item from Wishlist')
      } else {
        await axios.put('/api/wishlist', { productId })
        setWishlist([...wishlist, productId])
        toast.success('Added to wishlist')
      }
    } catch (error) {
      console.log()
    }
  }

  const handleAddToCart = (product) => {
    addItem(product)
    toast.success('Added Item to Cart')
  }

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage)
  }

  if (loading) {
    return <LoadingErrorComponent loading={true} />
  }
  if (error) {
    return <LoadingErrorComponent error={error} />
  }

  return (
    <div className="min-h-screen bg-white px-1 py-8 md:px-8">
      <Toaster position="top-right" />
      <div className="font-nian">
        <h1 className="ios-persian-title mb-8 mr-4 text-right font-nian text-4xl font-black text-gray-800">
          {(session?.user?.seller || session?.user?.admin) && 'پنل مدیریت فروشگاه'}
        </h1>

        <div className="mb-8 border border-black bg-white p-4 md:p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(180px,0.7fr)_minmax(220px,0.8fr)]">
            <label className="relative block">
              <span className="mb-2 block text-right text-sm font-black text-black">جستجو</span>
              <Search className="pointer-events-none absolute right-3 top-[3.15rem] h-4 w-4 text-stone-400" />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="جستجو بر اساس نام، برند یا دسته بندی"
                className="w-full rounded-none border border-black py-3 pr-10 pl-3 text-right text-base outline-none placeholder:text-stone-400"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-right text-sm font-black text-black">
                فیلتر گروه
              </span>
              <select
                value={selectedType}
                onChange={(event) => setSelectedType(event.target.value)}
                className="w-full rounded-none border border-black bg-white px-3 py-3 text-right text-base outline-none"
              >
                {TYPE_OPTIONS.map((option) => (
                  <option
                    key={option.value || 'all'}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-right text-sm font-black text-black">مرتب سازی</span>
              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className="w-full rounded-none border border-black bg-white px-3 py-3 text-right text-base outline-none"
              >
                {SORT_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-4 flex flex-col gap-3 text-right text-sm text-stone-500 md:flex-row md:items-center md:justify-between">
            <p>
              {products.length > 0
                ? `${formatToFa(products.length)} محصول در این صفحه نمایش داده شده است`
                : 'هیچ محصولی با فیلترهای فعلی پیدا نشد'}
            </p>
            <Button
              type="button"
              variant="outline"
              className="w-full rounded-none border-black px-4 py-2 text-black hover:bg-black hover:text-white md:w-auto"
              onClick={() => {
                setSearchTerm('')
                setSelectedType('')
                setSortOrder('newest')
              }}
            >
              پاک کردن فیلترها
            </Button>
          </div>
        </div>

        {products.length === 0 ? (
          <p className="py-20 text-center text-lg text-gray-600">محصولی پیدا نشد.</p>
        ) : (
          <div className="grid grid-cols-2 gap-1 md:gap-8 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <div
                key={product._id}
                className="transition duration-300 hover:drop-shadow relative"
              >
                <Image
                  width={560}
                  height={804}
                  src={product.displayImage || product.images?.[0] || ''}
                  alt={product.name}
                  className="w-full  md:h-96 object-cover"
                />
                {/* <Button
                  onClick={() => handleFeature(product._id)}
                  variant="outline"
                  size="icon"
                  className={`absolute top-2 left-2 bg-white hover:bg-gray-100 ${
                    product.featured ? 'text-yellow-500' : 'text-gray-500'
                  }`}
                >
                  <Star className="h-4 w-4" />
                </Button> */}
                <div className="flex flex-col justify-between bg-white px-6 py-3 font-nian md:flex-row md:items-end">
                  <div className="flex flex-col text-right">
                    <h3 className="md:text-xl font-semibold text-gray-800 mb-2">{product.name}</h3>
                    <p className="mb-2 text-sm text-stone-500">{product.brand || 'بدون برند'}</p>
                    <p className=" gap-2 text-lg md:text-2xl font-nian font-bold text-neutral-950 mb-1">
                      {formatToFa(product.price)}
                      <span className="text-sm mr-1">تومان</span>
                    </p>
                  </div>
                  <div className="flex justify-end">
                    <EditProductButton productId={product._id} />
                  </div>

                  {/* <div className="flex justify-between items-center">
                    <Button
                      onClick={() => handleAddToCart(product)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4  transition duration-300 flex items-center flex-grow mr-2"
                    >
                      <ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart
                    </Button>
                    <Button
                      onClick={() => toggleWishlist(product._id)}
                      variant="outline"
                      className={`border-2 font-semibold py-2 px-4 rounded-lg transition duration-300 flex items-center justify-center w-12 h-12
                        ${
                          wishlist.includes(product._id)
                            ? 'border-red-500 bg-red-500 text-white hover:bg-red-600'
                            : 'border-red-500 text-red-500 hover:bg-red-500 hover:text-white'
                        }`}
                    >
                      <Heart className="h-6 w-6" />
                    </Button>
                  </div> */}
                </div>
              </div>
            ))}
          </div>
        )}
        {products.length > 0 && totalPages > 1 && (
          <div className="mt-8 flex flex-row-reverse justify-center items-center space-x-4">
            <Button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="bg-black/70 hover:bg-black text-white rounded-none font-semibold py-2 px-2  transition duration-300"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <span className="text-lg font-semibold font-nian text-gray-700">
              صفحه {currentPage} از {totalPages}
            </span>
            <Button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="bg-black/70 hover:bg-black text-white rounded-none font-semibold py-2 px-2 transition duration-300"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Products
