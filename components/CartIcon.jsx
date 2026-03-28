'use client'

import { useEffect, useRef, useState } from 'react'
import useCartStore from '../store/cartStore'
import Cart from './Cart'

const CartIconNav = () => {
  const [isLoading, setIsLoading] = useState(true)
  const [itemCount, setItemCount] = useState(0)
  const { items, getTotalItems } = useCartStore()
  const [cart, setCart] = useState(false)
  const closeTimeoutRef = useRef(null)

  const clearCloseTimeout = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current)
      closeTimeoutRef.current = null
    }
  }

  const openCart = () => {
    clearCloseTimeout()
    setCart(true)
  }

  const scheduleCloseCart = () => {
    clearCloseTimeout()
    closeTimeoutRef.current = setTimeout(() => {
      setCart(false)
      closeTimeoutRef.current = null
    }, 500)
  }

  const toggleCart = () => {
    if (cart) {
      clearCloseTimeout()
      setCart(false)
      return
    }

    openCart()
  }

  useEffect(() => {
    setIsLoading(false)
    setItemCount(getTotalItems())
  }, [items, getTotalItems])

  useEffect(() => {
    return () => {
      clearCloseTimeout()
    }
  }, [])

  if (isLoading) {
    return null // Or a loading placeholder if you prefer
  }

  return (
    <div
      onClick={toggleCart}
      onMouseEnter={openCart}
      onMouseLeave={scheduleCloseCart}
    >
      <nav className="bg-inherit z-20">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between h-14">
            <div className="flex items-center">
              <div className="relative">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-gray-700 hover:text-gray-900 cursor-pointer"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                {itemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-black text-white text-base font-black rounded-full h-4 w-4 flex items-center justify-center font-nian">
                    {itemCount}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>
      <div
        className=" absolute left-2 md:left-6 bg-slate-100 "
        onMouseEnter={openCart}
        onMouseLeave={scheduleCloseCart}
      >
        {cart && <Cart />}
      </div>
    </div>
  )
}

export default CartIconNav
