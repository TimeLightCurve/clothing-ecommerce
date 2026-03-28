'use client'
import LoadingErrorComponent from '@/components/Loader/LoadingErrorComponent'
import { Button } from '@/components/ui/button'
import useCartStore from '@/store/cartStore'
import formatToFa from '@/utils/formatNumber'
import axios from 'axios'
import { ChevronLeft, ChevronRight, Edit, Heart, ShoppingCart, Star } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'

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
  const addItem = useCartStore((state) => state.addItem)
  const { data: session } = useSession()
  const router = useRouter()
  const user = session?.user?._id

  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const itemsPerPage = 12

  useEffect(() => {
    if (session) {
      fetchWishlist()
    }
    handleSubmit()
  }, [session, currentPage])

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
      const res = session?.user?.admin
        ? await axios.get(`/api/products/allProducts`, {
            params: { page: currentPage, limit: itemsPerPage },
          })
        : await axios.get(`/api/products/seller?user=${user}`)
      if (res.status === 200 || res.status === 201) {
        setProducts(res.data.products)
        setTotalPages(Math.ceil(res.data.total / itemsPerPage))
      }
    } catch (error) {
      if(error.status !== 404){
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
    <div className="bg-slate-50 min-h-screen p-8">
      <Toaster position="top-right" />
      <div className="">
        <h1 className="text-4xl font-black mr-4 mb-8  text-right text-gray-800 font-nian uppercase">
          {(session?.user?.seller || session?.user?.admin) && 'پنل مدیریت فروشگاه'}
        </h1>
        {products.length === 0 ? (
          <p className="text-center text-gray-600">No products found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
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
                  className="w-full h-96 object-cover"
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
                <div className="flex items-end justify-between px-6 py-3 font-nian bg-white">
                  <div className=" flex flex-col">
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">{product.name}</h3>
                    {/* <p className="text-gray-600 mb-4 text-base line-clamp-1">{product.description}</p> */}
                    <p className=" gap-2 text-2xl font-nian font-bold text-neutral-950 mb-1">
                      {formatToFa(product.price)}
                      <span className="text-sm mr-1">تومان</span>
                    </p>
                  </div>
                  <div className=' flex justify-end'>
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
        {products.length > 0 && (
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
