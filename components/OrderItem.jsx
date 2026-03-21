import { Button } from '@/components/ui/button'
import Image from 'next/image'
import Link from 'next/link'

const OrderItem = ({ order }) => {
  // Function to safely format the total
  const formatTotal = (total) => {
    if (typeof total === 'number') {
      return total.toFixed(2)
    } else if (typeof total === 'string' && !isNaN(parseFloat(total))) {
      return parseFloat(total).toFixed(2)
    }
    return 'N/A' // or any default value you prefer
  }

  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 bg-gray-50 transition-all duration-300 hover:bg-gray-100 animate-fadeIn text-right">
      <div className="flex items-center gap-4 flex-row">
        <Link
          href={`/product/${order?.product?._id || order?.cartProducts?.[0]?.product?._id || '#'}`}
          className="shrink-0 w-48"
        >
          <Image
            src={
              order?.product?.displayImage ||
              order?.product?.images?.[0] ||
              order?.cartProducts?.[0]?.product?.displayImage ||
              order?.cartProducts?.[0]?.product?.images?.[0] ||
              '/logo-2.png'
            }
            alt={order?.product?.name || order?.cartProducts?.[0]?.product?.name || 'محصول'}
            width={192}
            height={192}
            className="h-48 w-48 object-cover border border-gray-200 bg-white"
            unoptimized
          />
        </Link>

        <div>
          <p className="font-semibold text-lg text-gray-800">
            سفارش #{order._id ? order._id.slice(-6) : 'نامشخص'}
          </p>
          <p className="text-sm text-gray-500">
            تاریخ ثبت:{' '}
            {order.createdAt ? new Date(order.createdAt).toLocaleDateString('fa-IR') : 'نامشخص'}
          </p>
          <p className="text-sm text-gray-500">وضعیت: {order.status || 'نامشخص'}</p>
          <p className="text-sm font-medium text-indigo-600">جمع کل: ${formatTotal(order.total)}</p>
        </div>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="bg-white text-[#535C91] border-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:bg-slate-50 hover:border-[#1B1A55] focus:outline-none"
        onClick={() => (window.location.href = `/orders/${order._id}`)}
      >
        مشاهده جزئیات
      </Button>
    </div>
  )
}

export default OrderItem
