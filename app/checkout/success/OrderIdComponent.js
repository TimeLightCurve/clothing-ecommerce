'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function OrderIdComponent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!sessionId) {
      setLoading(false)
      return
    }

    let isMounted = true
    let intervalId

    const fetchOrder = async () => {
      try {
        const response = await fetch(`/api/orders/by-session?sessionId=${sessionId}`)
        const data = await response.json()

        if (!isMounted) {
          return
        }

        if (data.order) {
          setOrder(data.order)
          setLoading(false)
          clearInterval(intervalId)
          return
        }

        setLoading(true)
      } catch (error) {
        console.error('Error fetching order by session:', error)
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchOrder()
    intervalId = setInterval(fetchOrder, 2000)

    return () => {
      isMounted = false
      clearInterval(intervalId)
    }
  }, [sessionId])

  if (!sessionId) {
    return <p className="text-sm text-gray-500">شناسه پرداخت یافت نشد</p>
  }

  if (loading) {
    return <p className="text-sm text-gray-500">در حال تکمیل ثبت سفارش...</p>
  }

  if (order) {
    return (
      <Link
        href={`/orders/${order._id}`}
        className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
      >
        مشاهده سفارش شما
      </Link>
    )
  }

  return <p className="text-sm text-gray-500">جزئیات سفارش هنوز در دسترس نیست</p>
}
