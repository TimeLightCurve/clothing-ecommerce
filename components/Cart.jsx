import formatToFa from '@/utils/formatNumber'
import { AnimatePresence, motion } from 'framer-motion'
import { ShoppingCart, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import useCartStore from '../store/cartStore'

const Cart = () => {
  const [isLoading, setIsLoading] = useState(true)

  const { items, removeItem, clearCart, getTotalPrice, getTotalItems, updateItemQuantity } =
    useCartStore()

  useEffect(() => {
    setIsLoading(false)
  }, [])

  const handleRemove = (event, id) => {
    event.preventDefault()
    event.stopPropagation()
    removeItem(id)
  }

  const handleQuantityChange = (event, id, newQuantity) => {
    event.preventDefault()
    event.stopPropagation()
    if (newQuantity < 1) {
      removeItem(id)
    } else {
      updateItemQuantity(id, newQuantity)
    }
  }

  const handleCheckout = () => {
    window.location.href = '/checkout'
  }

  const getItemColor = (item) => item.selectedColor || item.color || item.colorName || '—'

  const getItemSize = (item) => item.selectedSize || item.size || item.sizes?.[0]?.label || '—'

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return (
    <div className="w-[95vw] md:w-[24rem] md:mx-auto p-4 bg-white border border-black shadow-lg font-nian ">
      {/* <h2 className="text-2xl font-bold text-center py-4 text-gray-800">Your Cart</h2> */}
      {items.length === 0 ? (
        <div className="text-center py-6 mt-12 pb-32">
          <ShoppingCart className="mx-auto h-12 w-12 text-black" />
          <p className="mt-4 text-2xl font-bold text-black">سبد شما خالی است.</p>
        </div>
      ) : (
        <>
          <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item._id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="flex h-full gap-2"
                >
                  <Image
                    src={item?.displayImage || item?.images?.[0]}
                    width={150}
                    height={250}
                    className=" object-cover"
                    alt={item.name}
                    unoptimized
                  />
                  <div className=" flex flex-col h-full ">
                    <div className=" flex-grow sm:mr-12 md:mr-0 font-nian">
                      <p className="text-xs text-gray-500">{item?.brand}</p>
                      <h3 className="font-semibold text-lg text-gray-800 pr-2">{item.name}</h3>
                      <p className="font-bold text-lg text-gray-800">
                        {formatToFa(item.price * item.quantity)}
                        <span className=" text-sm">تومان</span>
                      </p>

                      <div className="flex items-center mt-6">
                        <span className="text-sm">رنگ:</span>
                        <span className="mx-2 text-sm ">{getItemColor(item)}</span>
                      </div>

                      <div className="flex items-center mt-1">
                        <span className="text-sm">سایز:</span>
                        <span className="mx-2 text-sm ">{getItemSize(item)}</span>
                      </div>

                      <div className="flex items-center mt-1">
                        {/* <button
                          onClick={(e) => handleQuantityChange(e, item._id, item.quantity - 1)}
                          className="p-1 bg-gray-200 rounded-full"
                        >
                          <Minus className="h-4 w-4" />
                        </button> */}
                        <span className="text-sm">تعداد:</span>
                        <span className="mx-2 text-sm ">{item.quantity}</span>
                        {/* <button
                          onClick={(e) => handleQuantityChange(e, item._id, item.quantity + 1)}
                          className="p-1 bg-gray-200 rounded-full"
                        >
                          <Plus className="h-4 w-4" />
                        </button> */}
                      </div>

                      {/* <div className="flex items-center mt-1">
                        <span className="text-sm">قیمت:</span>
                        <span className="mx-2 text-sm ">{formatToFa(item.price)}</span>
                      </div> */}
                    </div>
                    <div className="text-right">
                      <button
                        onClick={(e) => handleRemove(e, item._id)}
                        className="mt-2 p-1 text-red-500 hover:bg-red-100 rounded-full transition-colors duration-150"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="border-t pt-4 mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span>قیمت کل محصولات:</span>
              <span className="font-semibold text-lg">
                {formatToFa(getTotalPrice())}
                <span className="text-sm">تومان</span>
              </span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span>هزینه ارسال:</span>
              <span className="font-semibold">محاسبه در هنگام تسویه حساب</span>
            </div>
            <div className="flex justify-between text-lg font-bold mt-4">
              <span>جمع کل:</span>
              <span className=" text-3xl">
                {formatToFa(getTotalPrice())}
                <span className="text-sm">تومان</span>
              </span>
            </div>
          </div>
          <div className="space-y-3">
            <button
              onClick={handleCheckout}
              className="w-full bg-black text-white py-3 font-semibold  hover:bg-gray-800 transition-colors duration-200"
            >
              ادامه به تسویه حساب
            </button>
            <button
              onClick={clearCart}
              className="w-full bg-white border-black border text-black py-3 font-semibold hover:bg-red-300 transition-colors duration-200"
            >
              پاک کردن سبد خرید
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default Cart
