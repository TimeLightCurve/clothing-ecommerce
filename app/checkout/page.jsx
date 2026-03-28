'use client'
import secureCheckout from '@/public/securecheckout.png'
import ssl from '@/public/ssl.png'
import formatToFa from '@/utils/formatNumber.js'
import { loadStripe } from '@stripe/stripe-js'
import axios from 'axios'
import { Lock, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import useCartStore from '../../store/cartStore.js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)

const Cart = ({ ids }) => {
  const { data: session } = useSession()
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { items, removeItem, clearCart, getTotalItems, getTotalPrice, updateItemQuantity } =
    useCartStore()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [city, setCity] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [streetAddress, setStreetAddress] = useState('')
  const [country, setCountry] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)

  const userId = session?.user?._id

  useEffect(() => {
    setIsLoading(false)
    const query = new URLSearchParams(window.location.search)
    if (query.get('success')) {
      setIsSuccess(true)
      clearCart()
    }

    // Set email if user is logged in
    if (session?.user?.email) {
      setEmail(session.user.email)
    }
  }, [session])

  const handleCheckout = async () => {
    if (isSubmitting) {
      return
    }

    const requiredFields = [
      { label: 'نام', value: name },
      { label: 'ایمیل', value: email },
      { label: 'شهر', value: city },
      { label: 'کد پستی', value: postalCode },
      { label: 'آدرس', value: streetAddress },
      { label: 'کشور', value: country },
    ]

    const missingField = requiredFields.find((field) => !field.value?.trim())

    if (missingField) {
      toast.error(`لطفاً ${missingField.label} را وارد کنید`)
      return
    }

    if (!items.length) {
      toast.error('سبد خرید شما خالی است')
      return
    }

    try {
      setIsSubmitting(true)

      console.log('Checkout data:', {
        name,
        email,
        city,
        postalCode,
        streetAddress,
        country,
        cartItems: items.map((item) => ({
          id: item._id,
          quantity: item.quantity,
          price: item.price,
          selectedSize: item.selectedSize || null,
          selectedColor: item.selectedColor || item.colorName || null,
        })),
        user: userId,
      })

      const response = await axios.post('/api/checkout', {
        name,
        email,
        city,
        postalCode,
        streetAddress,
        country,
        cartItems: items.map((item) => ({
          id: item._id,
          quantity: item.quantity,
          price: item.price,
          selectedSize: item.selectedSize || null,
          selectedColor: item.selectedColor || item.colorName || null,
        })),
        user: userId,
      })

      if (response.data.url) {
        window.location = response.data.url
      } else {
        throw new Error('No checkout URL received')
      }
    } catch (error) {
      console.error('Checkout error:', error)
      const errorMessage = error?.response?.data?.error || 'ثبت سفارش ناموفق بود'
      toast.error(errorMessage)
      // Handle the error (e.g., show an error message to the user)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity < 1) {
      removeItem(itemId)
    } else {
      updateItemQuantity(itemId, newQuantity)
    }
  }

  const renderEmailField = () => {
    if (session?.user?.email) {
      return (
        <input
          type="email"
          value={email}
          readOnly
          className="w-full p-2 border border-gray-300 rounded bg-gray-100 cursor-not-allowed text-right"
        />
      )
    } else {
      return (
        <input
          type="email"
          placeholder="ایمیل"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded focus:ring focus:ring-blue-200 text-right"
        />
      )
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    )
  }

  if (isSuccess) {
    return (
      <div
        className=" p-6 bg-white  text-right"
        dir="rtl"
      >
        <h1 className="text-2xl font-bold mb-4">از سفارش شما متشکریم!</h1>
        <p>به‌محض ارسال سفارش، جزئیات آن را از طریق ایمیل برای شما ارسال می‌کنیم.</p>
      </div>
    )
  }

  return (
    <div
      dir="rtl"
      className="text-right"
    >
      <div className=" mb-20 sm:mb-0 sm:block hidden font-nian px-4">
        <div className=" sm:mt-10 mt-4 sm:pt-16 sm:pb-20 mx-auto p-6 bg-slate-50">
          <h2 className="text-3xl font-bold text-center py-6 text-gray-800">سبد خرید شما</h2>
          {items.length === 0 ? (
            <div className="text-center py-10">
              <ShoppingCart className="mx-auto h-16 w-16 text-gray-400" />
              <p className="mt-4 text-xl text-gray-500">سبد خرید شما خالی است</p>
            </div>
          ) : (
            <>
              <div className=" flex items-start justify-between gap-8">
                <div className="flex flex-col w-3/4 pl-4">
                  {items.map((item) => (
                    <div
                      className="flex flex-col md:flex-row items-center justify-between p-4 border-b border-gray-200 hover:bg-gray-100 rounded-lg transition-colors duration-150 ease-in-out"
                      key={item._id}
                    >
                      <div className="flex items-center space-x-4 space-x-reverse w-full md:w-auto">
                        <Image
                          src={item?.displayImage || item?.images?.[0]}
                          width={200}
                          height={250}
                          className="object-cover "
                          alt={item.name}
                          unoptimized
                        />
                        <div className="flex flex-col w-full md:w-auto text-right">
                          <h3 className="font-semibold text-lg text-gray-800">{item.name}</h3>
                          <p className="text-sm font-bold text-gray-500">
                            <span className="font-normal">برند: </span>
                            {item?.brand}
                          </p>
                          <p className="text-sm font-bold text-gray-500">
                            <span className="font-normal">جنس: </span>
                            {item?.material}
                          </p>
                          <p className="text-sm font-bold text-gray-500">
                            <span className="font-normal">رنگ انتخابی: </span>
                            {item.selectedColor || 'نامشخص'}
                          </p>
                          <p className="text-sm font-bold text-gray-500">
                            <span className="font-normal">سایز انتخابی: </span>
                            {item.selectedSize || 'نامشخص'}
                          </p>
                          {/* <p className="text-sm font-bold text-gray-500">
                            <span className="font-normal">وضعیت: </span>
                            {item?.condition}
                          </p> */}
                          <div className="flex items-center mt-2 space-x-2 space-x-reverse">
                            <button
                              onClick={() =>
                                handleQuantityChange(item._id, (item.quantity || 1) - 1)
                              }
                              className="p-1  rounded-full hover:bg-gray-300 transition-colors duration-150 ease-in-out"
                            >
                              <Minus className="h-5 w-5 text-gray-700" />
                            </button>
                            <span className="mx-2 text-xl">{item.quantity || 1}</span>
                            <button
                              onClick={() =>
                                handleQuantityChange(item._id, (item.quantity || 1) + 1)
                              }
                              className="p-1  rounded-full hover:bg-gray-300 transition-colors duration-150 ease-in-out"
                            >
                              <Plus className="h-5 w-5 text-gray-700" />
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 space-x-reverse mt-4 md:mt-0">
                        <span className="font-bold text-2xl text-gray-800">
                          {formatToFa(item.price * (item.quantity || 1))}{' '}
                          <span className="text-sm">تومان</span>
                        </span>
                        <button
                          onClick={() => removeItem(item._id)}
                          className="p-2 text-red-500 hover:bg-red-100 rounded-full transition-colors duration-150 ease-in-out"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col w-1/4 sticky top-6 self-start">
                  <div className="mt-6 space-y-2 bg-slate-50/20 p-4 ">
                    <div className="flex justify-between text-2xl flex-row">
                      <span>تعداد کالا:</span>
                      <span className="font-semibold">{formatToFa(getTotalItems())}</span>
                    </div>
                    <div className="flex justify-between text-2xl flex-row">
                      <span>مبلغ کل:</span>
                      <span className="font-bold">
                        {formatToFa(getTotalPrice())}
                        <span className="text-sm">تومان</span>
                      </span>
                    </div>
                  </div>
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="نام"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded focus:ring focus:ring-blue-200 text-right"
                    />
                    {renderEmailField()}
                    <input
                      type="text"
                      placeholder="شهر"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded focus:ring focus:ring-blue-200 text-right"
                    />
                    <input
                      type="text"
                      placeholder="کد پستی"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded focus:ring focus:ring-blue-200 text-right"
                    />
                    <input
                      type="text"
                      placeholder="آدرس"
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded focus:ring focus:ring-blue-200 text-right"
                    />
                    <input
                      type="text"
                      placeholder="کشور"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded focus:ring focus:ring-blue-200 text-right"
                    />
                  </div>
                  <div className="flex justify-center mt-6">
                    <button
                      onClick={handleCheckout}
                      disabled={isSubmitting}
                      className="bg-black text-white w-full py-4 px-4 hover:bg-gray-900 transition-colors duration-150 ease-in-out flex items-center justify-center space-x-2 space-x-reverse disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Lock className="h-5 w-5 text-white" />
                      <span>{isSubmitting ? 'در حال ثبت سفارش...' : 'ادامه فرایند پرداخت'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile view */}
      <div className="min-h-screen mb-20 sm:mb-0 flex flex-col sm:hidden">
        <div className="max-w-4xl sm:mt-20 mt-4 sm:pt-16 sm:pb-20 mx-auto p-6 bg-slate-50 shadow-xl rounded-lg flex-grow">
          <h2 className="text-3xl font-bold text-center py-6 text-gray-800">سبد خرید شما</h2>
          {items.length === 0 ? (
            <div className="text-center py-10">
              <ShoppingCart className="mx-auto h-16 w-16 text-gray-400" />
              <p className="mt-4 text-xl text-gray-500">سبد خرید شما خالی است</p>
            </div>
          ) : (
            <>
              <div className="max-h-[calc(100vh-200px)] overflow-y-auto">
                {items.map((item) => (
                  <div
                    className="flex flex-col md:flex-row-reverse items-center justify-between p-4 border-b border-gray-200 hover:bg-gray-100 rounded-lg transition-colors duration-150 ease-in-out"
                    key={item._id}
                  >
                    <div className="flex items-center space-x-4 space-x-reverse w-full md:w-auto">
                      <Image
                        src={item?.displayImage || item?.images?.[0]}
                        width={280}
                        height={380}
                        className="object-cover"
                        alt={item.name}
                        unoptimized
                      />
                      <div className="flex flex-col w-full md:w-auto text-right">
                        <h3 className="font-semibold text-lg text-gray-800">{item.name}</h3>
                        <p className="text-sm font-bold text-gray-500">
                          <span className="font-normal">برند: </span>
                          {item?.brand}
                        </p>
                        <p className="text-sm font-bold text-gray-500">
                          <span className="font-normal">جنس: </span>
                          {item?.material}
                        </p>
                        <p className="text-sm font-bold text-gray-500">
                          <span className="font-normal">رنگ انتخابی: </span>
                          {item.selectedColor || 'نامشخص'}
                        </p>
                        <p className="text-sm font-bold text-gray-500">
                          <span className="font-normal">سایز انتخابی: </span>
                          {item.selectedSize || 'نامشخص'}
                        </p>

                        <div className="flex items-center mt-2 space-x-2 space-x-reverse">
                          <button
                            onClick={() => handleQuantityChange(item._id, (item.quantity || 1) - 1)}
                            className="p-1 bg-gray-200 rounded-full hover:bg-gray-300 transition-colors duration-150 ease-in-out"
                          >
                            <Minus className="h-4 w-4 text-gray-700" />
                          </button>
                          <span className="mx-2 text-sm">{item.quantity || 1}</span>
                          <button
                            onClick={() => handleQuantityChange(item._id, (item.quantity || 1) + 1)}
                            className="p-1 bg-gray-200 rounded-full hover:bg-gray-300 transition-colors duration-150 ease-in-out"
                          >
                            <Plus className="h-4 w-4 text-gray-700" />
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 space-x-reverse mt-4 md:mt-0">
                      <span className="font-bold text-lg text-gray-800">
                        {formatToFa(item.price * (item.quantity || 1))}
                        <span className="text-sm">تومان</span>
                      </span>
                      <button
                        onClick={() => removeItem(item._id)}
                        className="p-2 text-red-500 hover:bg-red-100 rounded-full transition-colors duration-150 ease-in-out"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 space-y-2 bg-slate-50/20 p-4 rounded-lg shadow-lg">
                <div className="flex justify-between text-lg flex-row-reverse">
                  <span>تعداد کالا:</span>
                  <span className="font-semibold">{formatToFa(getTotalItems())}</span>
                </div>
                <div className="flex justify-between text-xl flex-row-reverse">
                  <span>مبلغ کل:</span>
                  <span className="font-bold">
                    {formatToFa(getTotalPrice())} <span className="text-sm">تومان</span>
                  </span>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="نام"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded focus:ring focus:ring-blue-200 text-right"
                />
                {renderEmailField()}
                <input
                  type="text"
                  placeholder="شهر"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded focus:ring focus:ring-blue-200 text-right"
                />
                <input
                  type="text"
                  placeholder="کد پستی"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded focus:ring focus:ring-blue-200 text-right"
                />
                <input
                  type="text"
                  placeholder="آدرس"
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded focus:ring focus:ring-blue-200 text-right"
                />
                <input
                  type="text"
                  placeholder="کشور"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded focus:ring focus:ring-blue-200 text-right"
                />
              </div>
              <div className="flex justify-center mt-6">
                <button
                  onClick={handleCheckout}
                  disabled={isSubmitting}
                  className="bg-gradient-to-b sm:w-[50%] w-full from-blue-400 to-blue-500 text-white py-2 px-4 rounded-md hover:from-blue-500 hover:to-blue-600 transition-colors duration-150 ease-in-out shadow-lg flex items-center justify-center space-x-2 space-x-reverse"
                >
                  <Lock className="h-5 w-5 text-white" />
                  <span>{isSubmitting ? 'در حال ثبت سفارش...' : 'ادامه فرایند پرداخت'}</span>
                </button>
              </div>
              <div className="mt-8 flex justify-center items-center space-x-4 space-x-reverse">
                <Image
                  src={secureCheckout}
                  alt="پرداخت امن"
                  width={250}
                  height={250}
                />
                <Image
                  src={ssl}
                  alt="پرداخت امن"
                  width={105}
                  height={105}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Cart
