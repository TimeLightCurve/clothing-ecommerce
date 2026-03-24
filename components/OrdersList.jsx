import { CardContent, CardHeader } from '@/components/ui/card'
import axios from 'axios'
import { useSession } from 'next-auth/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import OrderItem from './OrderItem'

const OrdersList = () => {
  const { data: session } = useSession()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [page, setPage] = useState(1)

  const observer = useRef()

  const lastOrderElementRef = useCallback(
    (node) => {
      if (loading || loadingMore || !hasMore) return
      if (observer.current) observer.current.disconnect()
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0]?.isIntersecting) {
          setPage((prevPage) => prevPage + 1)
        }
      })
      if (node) observer.current.observe(node)
    },
    [loading, loadingMore, hasMore],
  )

  useEffect(() => {
    if (!session?.user?.email) {
      return
    }

    setOrders([])
    setHasMore(false)
    setPage(1)
  }, [session?.user?.email])

  useEffect(() => {
    if (session?.user?.email) {
      fetchOrders()
    }
  }, [page, session?.user?.email])

  const fetchOrders = async () => {
    try {
      setLoadingMore(true)
      const res = await axios.get(`/api/orders?page=${page}&limit=10&email=${session.user.email}`)
      setOrders((prevOrders) => {
        const seenOrderIds = new Set(prevOrders.map((order) => order._id))
        const nextOrders = res.data.orders.filter((order) => !seenOrderIds.has(order._id))

        return [...prevOrders, ...nextOrders]
      })
      setHasMore(res.data.hasMore)
    } catch (error) {
      console.log(error)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  if (!session) {
    return (
      <p
        className="text-right"
        dir="rtl"
      >
        برای استفاده از این بخش وارد حساب کاربری شوید.
      </p>
    )
  }

  return (
    <div
      className="w-full bg-white overflow-hidden transition-all duration-300 text-right"
      dir="rtl"
    >
      <CardHeader className="bg-black p-6">
        <h2 className="text-3xl font-bold text-white">سفارش‌های شما</h2>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        {orders.length === 0 && !loading ? (
          <p className="text-center text-gray-500">شما هنوز سفارشی ثبت نکرده‌اید.</p>
        ) : (
          orders.map((order, index) => (
            <div
              key={order._id}
              ref={index === orders.length - 1 ? lastOrderElementRef : null}
            >
              <OrderItem order={order} />
            </div>
          ))
        )}
        {(loading || loadingMore) && (
          <div className="flex flex-col justify-center items-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-900 mb-4"></div>
            <p className="text-gray-600 font-medium">
              در حال بارگذاری سفارش‌های بیشتر، لطفاً صبر کنید...
            </p>
          </div>
        )}
      </CardContent>
    </div>
  )
}

export default OrdersList
