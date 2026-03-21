'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

export default function OrderIdComponent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')

  if (orderId) {
    return (
      <Link
        href={`/orders/${orderId}`}
        className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
      >
        مشاهده سفارش شما
      </Link>
    )
  } else {
    return <p className="text-sm text-gray-500">جزئیات سفارش در دسترس نیست</p>
  }
}
