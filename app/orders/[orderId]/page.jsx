'use client'
import formatToFa from '@/utils/formatNumber'
import { CalendarIcon, CheckCircleIcon, CreditCardIcon, TruckIcon } from '@heroicons/react/24/solid'
import axios from 'axios'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function OrderDetails({ params }) {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { orderId } = params

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await axios.get(`/api/orders/${orderId}`)
        if (res.status === 200) {
          console.log(res.data)

          setOrder(res.data)
        }
      } catch (error) {
        console.log(error)
      } finally {
        setLoading(false)
      }
    }
    fetchOrder()
  }, [orderId])

  if (loading) {
    return (
      <div
        className="flex justify-center items-center h-screen"
        dir="rtl"
      >
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-blue-400"></div>
      </div>
    )
  }
  if (error) {
    return (
      <div
        className="text-center text-red-500"
        dir="rtl"
      >
        {error}
      </div>
    )
  }
  if (!order) {
    return (
      <div
        className="text-center mt-8"
        dir="rtl"
      >
        سفارش پیدا نشد
      </div>
    )
  }

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' }
    return new Date(dateString).toLocaleDateString('fa-IR', options)
  }

  return (
    <div
      className="bg-gray-100 min-h-screen py-12 px-4 sm:px-6 lg:px-8 text-right font-nian"
      dir="rtl"
    >
      <div className="max-w-3xl mx-auto bg-white
      
       overflow-hidden">
        <div className="bg-black px-6 py-4">
          <h1 className="text-3xl font-bold text-white">خلاصه سفارش</h1>
          <p className="text-indigo-100">از خرید شما متشکریم!</p>
        </div>

        <div className="p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
            <div className="flex items-center justify-end gap-2">
              <CalendarIcon className="h-6 w-6 text-gray-400" />
              <span className="text-gray-600">تاریخ سفارش: {formatDate(order.createdAt)}</span>
            </div>
            <div className="flex items-center justify-end gap-2">
              <CreditCardIcon className="h-6 w-6 text-gray-400" />
              <span className="text-gray-600">
                وضعیت پرداخت: {order.paid ? 'پرداخت شده' : 'در انتظار پرداخت'}
              </span>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">آیتم‌های سفارش</h2>
            <div className="space-y-4">
              {order.cartProducts.map((item) => (
                <div
                  key={`${item.product._id}-${item.selectedColor || 'no-color'}-${item.selectedSize || 'no-size'}`}
                  className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 rounded-lg"
                >
                  <Link
                    className="flex items-center gap-4 flex-row"
                    href={`/product/${item.product._id}`}
                  >
                    <Image
                      height={500}
                      width={500}
                      src={item?.product?.displayImage || item?.product?.images?.[0]}
                      alt={item?.product?.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="text-right">
                      <h3 className="text-lg font-medium text-gray-900">{item.product.name}</h3>
                      {/* <p className="text-gray-500">
                        {item.product.description.slice(0, 50) + ' ...'}
                      </p> */}
                      <p className="text-sm text-gray-600">تعداد: {item.quantity}</p>
                      <p className="text-sm text-gray-600">
                        رنگ: {item.selectedColor || 'نامشخص'}
                      </p>
                      <p className="text-sm text-gray-600">
                        سایز: {item.selectedSize || 'نامشخص'}
                      </p>
                    </div>
                  </Link>
                  <span className="text-2xl font-semibold text-gray-700">
                    {formatToFa(item.price * item.quantity)}
                      <span className="text-sm">تومان</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 border-t border-gray-200 pt-6">
            <div className="flex justify-between items-center flex-row-reverse">
              <span className="text-2xl font-bold text-gray-900">جمع کل</span>
              <span className="text-2xl font-bold text-black">{formatToFa(order.total)} تومان</span>
            </div>
          </div>

          <div className="mt-8 border-t border-gray-200 pt-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">اطلاعات ارسال</h2>
            <div className=" p-4 rounded-lg">
              <p className="text-gray-700">
                <span className="font-medium">نام:</span> {order.name}
              </p>
              <p className="text-gray-700">
                <span className="font-medium">آدرس:</span> {order.streetAddress}, {order.city},{' '}
                {order.postalCode}
              </p>
              <p className="text-gray-700">
                <span className="font-medium">کشور:</span> {order.country}
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-gray-200 pt-6">
            <div className="flex items-center justify-end gap-2">
              <TruckIcon className="h-6 w-6 text-indigo-500" />
              <span className="text-lg font-medium text-gray-900">وضعیت سفارش:  {order.status === 'processing' ? 'در حال پردازش' : order.status === 'delivered' ? 'تحویل داده شد' : order.status === 'payment_failed' ? 'پرداخت ناموفق' : order.status || 'نامشخص'}</span>
            </div>
            <div className="mt-4 bg-indigo-50 p-4 rounded-lg text-right">
              <div className="flex items-center justify-end gap-2">
                <CheckCircleIcon className="h-5 w-5 text-green-500" />
                <span className="text-gray-700">وضعیت فعلی سفارش شما:  {order.status === 'processing' ? 'در حال پردازش' : order.status === 'delivered' ? 'تحویل داده شد' : order.status === 'payment_failed' ? 'پرداخت ناموفق' : order.status || 'نامشخص'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 px-6 py-4 mt-6">
          <p
            className="text-sm text-gray-500 text-center"
            dir="rtl"
          >
            اگر درباره سفارش خود سوالی دارید، لطفاً با پشتیبانی مشتریان تماس بگیرید.
          </p>
        </div>
      </div>
    </div>
  )
}
