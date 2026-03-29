import { Button } from '@/components/ui/button'
import Image from 'next/image'
import Link from 'next/link'

const OrderItem = ({ order }) => {
  // Function to safely format the total
  const formatTotal = (total) => {
    if (typeof total === 'number') {
      return total
    } else if (typeof total === 'string' && !isNaN(parseFloat(total))) {
      return parseFloat(total)
    }
    return 'N/A' // or any default value you prefer
  }

  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 bg-gray-50 transition-all duration-300 hover:bg-gray-100 animate-fadeIn text-right">
      <div className="flex items-center gap-4 flex-row">
        <div className="shrink-0  md:w-48">
          <div className="grid grid-cols-2 gap-2">
            {(order?.cartProducts?.length ? order.cartProducts : [order?.product])
              .filter(Boolean)
              .slice(0, 4)
              .map((productItem, index) => {
                const product = productItem?.product || productItem
                const productHref = product?._id ? `/product/${product._id}` : '#'
                const productImage = product?.displayImage || product?.images?.[0] || '/logo-2.png'

                return (
                  <Link
                    key={`${product?._id || 'product'}-${index}`}
                    href={productHref}
                    className="block"
                  >
                    <Image
                      src={productImage}
                      alt={product?.name || 'محصول'}
                      width={96}
                      height={96}
                      className="h-20 w-full object-cover border border-gray-200 bg-white"
                      unoptimized
                    />
                  </Link>
                )
              })}
          </div>
        </div>

                {/* <div className="mt-2 space-y-1 text-sm text-gray-600">
                  {(order?.cartProducts || []).map((item, index) => (
                    <p key={`${order._id}-selection-${index}`}>
                      {item.selectedColor ? `رنگ: ${item.selectedColor}` : 'رنگ: نامشخص'}
                      {'  '}|{'  '}
                      {item.selectedSize ? `سایز: ${item.selectedSize}` : 'سایز: نامشخص'}
                    </p>
                  ))}
                </div> */}
        <div>
          <p className="font-semibold text-lg text-gray-800">
            سفارش #{order._id ? order._id.slice(-6) : 'نامشخص'}
          </p>
          <p className="text-sm text-gray-500">
            تاریخ ثبت:{' '}
            {order.createdAt ? new Date(order.createdAt).toLocaleDateString('fa-IR') : 'نامشخص'}
          </p>
          <p className="text-lg text-gray-500">
            وضعیت: {order.status === 'processing' ? 'در حال پردازش' : order.status === 'delivered' ? 'تحویل داده شد' : order.status === 'payment_failed' ? 'پرداخت ناموفق' : order.status || 'نامشخص'}
          </p>
          <p className="text-lg text-gray-500">تعداد محصول: {order?.cartProducts?.length || 0}</p>
          <p className="text-lg font-medium text-indigo-600">
            جمع کل: {formatTotal(order.total)}
            <span className="text-sm"> تومان</span>
          </p>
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
