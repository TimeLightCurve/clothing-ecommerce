import Link from 'next/link'
import { Suspense } from 'react'
import OrderIdComponent from './OrderIdComponent'

export default function CheckoutSuccess() {
  return (
    <div
      className="min-h-screen bg-gray-100 flex flex-col justify-center items-center px-4 text-right font-nian"
      dir="rtl"
    >
      <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
        <svg
          className="mx-auto h-16 w-16 text-black"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M5 13l4 4L19 7"
          />
        </svg>
        <h2 className="mt-6 text-3xl font-extrabold text-gray-900">پرداخت با موفقیت انجام شد!</h2>
        <p className="mt-2 text-base text-gray-600">
          از خرید شما سپاسگزاریم. جزئیات سفارش از طریق ایمیل برای شما ارسال شده است.
        </p>
        <div className="mt-8">
          <Suspense
            fallback={<p className="text-sm text-gray-500">در حال بارگذاری جزئیات سفارش...</p>}
          >
            <OrderIdComponent />
          </Suspense>
        </div>
        <div className="mt-8">
          <Link
            href="/"
            className="w-full flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-black hover:bg-gray-800"
          >
            ادامه خرید
          </Link>
        </div>
      </div>
    </div>
  )
}
