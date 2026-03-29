'use client'

import formatToFa from '@/utils/formatNumber'
import axios from 'axios'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle, ChevronLeft, ChevronRight, Loader2, Package } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

const Orders = () => {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [orders, setOrders] = useState([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(false)
  const [totalOrders, setTotalOrders] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const [submittedSearch, setSubmittedSearch] = useState('')
  const [confirmationState, setConfirmationState] = useState(null)
  const [activeStatusTab, setActiveStatusTab] = useState('processing')
  const [statusCounts, setStatusCounts] = useState({ processing: 0, shipped: 0, delivered: 0 })
  const limit = 5

  const statusTabs = [
    { key: 'processing', label: 'در حال پردازش' },
    { key: 'shipped', label: 'ارسال شده' },
    { key: 'delivered', label: 'تحویل داده شده' },
  ]

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const query = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        status: activeStatusTab,
      })

      if (submittedSearch.trim()) {
        query.set('search', submittedSearch.trim())
      }

      const res = await axios.get(`/api/ordersAdmin?${query.toString()}`)
      setOrders(res.data.orders || [])
      setHasMore(res.data.hasMore)
      setTotalOrders(res.data.totalOrders || 0)
      setStatusCounts(res.data.statusCounts || { processing: 0, shipped: 0, delivered: 0 })
    } catch (error) {
      console.log(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [page, submittedSearch, activeStatusTab])

  useEffect(() => {
    if (status !== 'authenticated' && !session?.user) {
      router.push('/')
    }
  }, [status, session, router])

  const handleNextPage = () => {
    if (hasMore) {
      setPage((currentPage) => currentPage + 1)
    }
  }

  const handlePrevPage = () => {
    if (page > 1) {
      setPage((currentPage) => currentPage - 1)
    }
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    setPage(1)
    setSubmittedSearch(searchTerm)
  }

  const handleClearSearch = () => {
    setSearchTerm('')
    setSubmittedSearch('')
    setPage(1)
  }

  const handleTabChange = (tabStatus) => {
    setActiveStatusTab(tabStatus)
    setPage(1)
  }

  const handleStatusToggle = async (orderId, status) => {
    try {
      const res = await axios.put('/api/orders', { orderId, status })

      if (res.data.order) {
        await fetchOrders()
      }
    } catch (error) {
      console.log(error)
    }
  }

  const openConfirmationModal = (order, status) => {
    setConfirmationState({
      orderId: order._id,
      orderName: order.name,
      currentStatus: order.status,
      nextStatus: status,
    })
  }

  const closeConfirmationModal = () => {
    setConfirmationState(null)
  }

  const confirmStatusChange = async () => {
    if (!confirmationState) {
      return
    }

    await handleStatusToggle(confirmationState.orderId, confirmationState.nextStatus)
    closeConfirmationModal()
  }

  const totalPages = Math.ceil(totalOrders / limit)

  return (
    <div
      className="min-h-screen bg-gray-100 px-4 py-6 sm:px-6 lg:px-8 text-right"
      dir="rtl"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 bg-black px-6 py-4">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">سفارش‌ها</h1>
        </div>

        <div className="mb-6 flex flex-wrap gap-3 rounded-none border border-gray-200 bg-white p-3 shadow-sm">
          {statusTabs.map((tab) => {
            const isActive = activeStatusTab === tab.key

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTabChange(tab.key)}
                className={`flex items-center gap-2 border px-4 py-2 text-base font-medium transition-colors duration-200 ${
                  isActive
                    ? 'border-black bg-black text-white'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-black hover:text-black'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full w-7 h-7 text-lg ${
                    isActive ? 'bg-white text-black' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {statusCounts[tab.key] || 0}
                </span>
              </button>
            )
          })}
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="mb-6 rounded-none border border-gray-200 bg-white p-4 shadow-sm"
        >
          <div className="grid gap-3 md:grid-cols-[1fr_auto_auto] md:items-center">
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="جستجو بر اساس نام، محصول، آدرس، ایمیل یا کد پستی"
              className="w-full border border-gray-300 bg-white px-4 py-3 text-right outline-none transition-colors focus:border-black"
            />

            <button
              type="submit"
              className="bg-black px-5 py-3 text-white transition-colors duration-200 hover:bg-gray-800"
            >
              جستجو
            </button>

            <button
              type="button"
              onClick={handleClearSearch}
              className="border border-gray-300 bg-white px-5 py-3 text-gray-700 transition-colors duration-200 hover:bg-gray-50"
            >
              پاک کردن
            </button>
          </div>
          <p className="mt-3 text-sm text-gray-500">
            جستجو روی نام سفارش، ایمیل، شهر، آدرس، کد پستی، کشور و نام محصول اعمال می‌شود.
          </p>
        </form>

        <div className="mb-4 flex items-center justify-between text-sm text-gray-600">
          <span>تعداد سفارش: {totalOrders}</span>
          <span>
            وضعیت فعلی:{' '}
            {activeStatusTab === 'processing'
              ? 'در حال پردازش'
              : activeStatusTab === 'shipped'
                ? 'ارسال شده'
                : 'تحویل داده شده'}
          </span>
          {submittedSearch ? (
            <span>فیلتر فعال: {submittedSearch}</span>
          ) : (
            <span>فیلتر فعال نیست</span>
          )}
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {orders.map((order) => (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="border border-gray-200 bg-white p-4 sm:p-6"
                >
                  <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                        {order.name}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                      <span
                        className={`rounded-full px-3 py-1 text-sm font-medium ${
                          order.status === 'delivered'
                            ? 'bg-green-200 text-green-800'
                            : order.status === 'shipped'
                              ? 'bg-blue-200 text-blue-800'
                              : order.status === 'processing'
                                ? 'bg-yellow-200 text-yellow-800'
                                : order.status === 'payment_failed'
                                  ? 'bg-red-200 text-red-800'
                                  : 'bg-slate-200 text-slate-800'
                        }`}
                      >
                        {order.status === 'delivered'
                          ? 'تحویل داده شد'
                          : order.status === 'shipped'
                            ? 'ارسال شده'
                            : order.status === 'processing'
                              ? 'در حال پردازش'
                              : order.status === 'payment_failed'
                                ? 'پرداخت ناموفق'
                                : order.status || 'نامشخص'}
                      </span>

                      {order.status !== 'shipped' && (
                        <button
                          onClick={() =>
                            openConfirmationModal(
                              order,
                              order.status === 'processing' ? 'shipped' : 'processing',
                            )
                          }
                          className="flex items-center gap-2 border border-black bg-white px-3 py-1 text-black transition-colors duration-200 hover:bg-gray-100"
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span>
                            {order.status === 'processing'
                              ? 'ارسال شده'
                              : 'بازگشت به در انتظار ارسال'}
                          </span>
                        </button>
                      )}

                      {order.status !== 'processing' && (
                        <button
                          onClick={() =>
                            openConfirmationModal(
                              order,
                              order.status === 'delivered' ? 'shipped' : 'delivered',
                            )
                          }
                          className="flex items-center gap-2 bg-green-500 px-3 py-1 text-white transition-colors duration-200 hover:bg-green-600"
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span>
                            {order.status === 'shipped' ? 'تحویل داده شد' : 'بازگشت به ارسال شده'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid md:gap-12 text-gray-700 grid-cols-1 md:grid-cols-2 border border-black w-full md:w-fit p-3">
                    <div className="space-y-1 text-base ">
                      <p>
                        <strong>ایمیل:</strong> {order.email}
                      </p>
                      <p>
                        <strong>شهر:</strong> {order.city}
                      </p>
                      <p className=' flex gap-1'>
                        <strong>تاریخ ثبت:</strong>{' '}
                        {new Date(order.createdAt)
                          .toLocaleString('fa-IR')
                          .split(',')
                          .map((part, index) => {
                            if (index === 0) {
                              return <span key={index}>{part}</span>
                            } else{
                              return <span key={index}>ساعت: {part}</span>
                            }
                          })}
                      </p>
                    </div>
                    <div className="space-y-1 text-base">
                      <p>
                        <strong>کد پستی:</strong> {order.postalCode}
                      </p>
                      {/* <p>
                        <strong>کشور:</strong> {order.co
                        
                        
                        
                        
                        
                        untry}
                      </p> */}

                      <p>
                        <strong>مبلغ کل:</strong> {formatToFa(order.total)} تومان
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 mr-2 text-gray-600 text-md">
                    <strong>آدرس:</strong> {order.streetAddress}
                  </p>

                  <div className="mt-2">
                    <h3 className="mb-1 text-lg font-medium">محصولات:</h3>
                    <div className=" grid grid-cols-3 md:grid-cols-5 gap-2">
                      {(order.cartProducts || []).map((productItem, index) => {
                        const product = productItem?.product

                        return (
                          <div
                            key={`${order._id}-${index}`}
                            className="flex flex-col w-full h-52 md:h-64  md:gap-3 justify-between bg-gray-50 p-3  "
                          >
                            {product ? (
                              <div className=" flex flex-col md:flex-row w-full h-fit  md:items-end gap-2">
                                <Link
                                  href={`/product/${product._id}`}
                                  passHref
                                >
                                  <Image
                                    src={
                                      product.displayImage || product.images?.[0] || '/logo-2.png'
                                    }
                                    alt={product.name || 'محصول'}
                                    width={196}
                                    height={196}
                                    className="w-full aspect-square border border-gray-200 bg-white object-cover"
                                    unoptimized
                                  />
                                </Link>
                                <div className=" flex flex-col w-fit ">
                                  <p className="text-xs md:text-base text-gray-600 text-nowrap">
                                    تعداد: 
                                    <span className='text-sm font-bold'>
                                      {productItem.quantity}
                                    </span>
                                    {/* | قیمت: {productItem.price}{' '}
                                      تومان */}
                                  </p>
                                  <p className="text-xs md:text-sm text-gray-600 text-nowrap">
                                    رنگ: {productItem.selectedColor || 'نامشخص'}
                                  </p>
                                  <p className="text-xs md:text-sm text-gray-600 text-nowrap">
                                    سایز: {productItem.selectedSize || 'نامشخص'}
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <Package className="h-6 w-6 flex-shrink-0 text-blue-500" />
                            )}

                            <div className="">
                              {product ? (
                                <Link
                                  href={`/product/${product._id}`}
                                  passHref
                                >
                                  <div className="cursor-pointer md:p-2 transition-colors duration-200 hover:bg-gray-100">
                                    <p className="font-medium text-sm md:text-base text-blue-600 hover:underline text-pretty truncate">
                                      {product.name}
                                    </p>
                                  </div>
                                </Link>
                              ) : (
                                <p className="text-red-500">جزئیات محصول در دسترس نیست</p>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <div className="mt-6 flex flex-row-reverse items-center justify-between">
              <button
                onClick={handlePrevPage}
                disabled={page === 1}
                className="flex  flex-row-reverse items-center gap-2 bg-blue-500 px-4 py-2 text-white transition-colors duration-200 disabled:bg-gray-300"
              >
                <ChevronLeft className="h-5 w-5" />
                <span className="hidden sm:inline">قبلی</span>
              </button>

              <span className="text-lg text-gray-700">
                صفحه {page} از {totalPages}
              </span>

              <button
                onClick={handleNextPage}
                disabled={!hasMore}
                className="flex  flex-row-reverse items-center gap-2 bg-blue-500 px-4 py-2 text-white transition-colors duration-200 disabled:bg-gray-300"
              >
                <span className="hidden sm:inline">بعدی</span>
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {confirmationState && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
            <div className="w-full max-w-md border border-gray-200 bg-white p-6 text-right shadow-2xl">
              <h2 className="text-xl font-bold text-gray-900">تایید تغییر وضعیت</h2>
              <p className="mt-3 text-sm text-gray-600">
                آیا مطمئن هستید که می‌خواهید وضعیت سفارش{' '}
                <span className="font-semibold text-gray-900">{confirmationState.orderName}</span>{' '}
                را از{' '}
                <span className="font-semibold text-gray-900">
                  {confirmationState.currentStatus === 'processing'
                    ? 'در حال پردازش'
                    : confirmationState.currentStatus === 'shipped'
                      ? 'ارسال شده'
                      : confirmationState.currentStatus === 'delivered'
                        ? 'تحویل داده شد'
                        : confirmationState.currentStatus}
                </span>{' '}
                به{' '}
                <span className="font-semibold text-gray-900">
                  {confirmationState.nextStatus === 'processing'
                    ? 'در حال پردازش'
                    : confirmationState.nextStatus === 'shipped'
                      ? 'ارسال شده'
                      : confirmationState.nextStatus === 'delivered'
                        ? 'تحویل داده شد'
                        : confirmationState.nextStatus}
                </span>{' '}
                تغییر دهید؟
              </p>
              <p className="mt-3 text-sm text-red-600">
                این تغییر ممکن است اعلان وضعیت برای کاربر ارسال کند.
              </p>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeConfirmationModal}
                  className="border border-gray-300 bg-white px-4 py-2 text-gray-700 transition-colors duration-200 hover:bg-gray-50"
                >
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={confirmStatusChange}
                  className="bg-black px-4 py-2 text-white transition-colors duration-200 hover:bg-gray-800"
                >
                  تایید و ادامه
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Orders
