'use client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { motion } from 'framer-motion'
import { AlertCircle, Lock, Mail } from 'lucide-react'
import { signIn, useSession } from 'next-auth/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FaGoogle } from 'react-icons/fa'

const Login = () => {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [user, setUser] = useState({
    email: '',
    password: '',
  })

  //handle the input changes aka when a user is typing something
  const handleInputChange = (event) => {
    const { name, value } = event.target
    setUser((prevInfo) => ({ ...prevInfo, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (!user.email || !user.password) {
        setError('Please fill in all the fields')
      }
      const emailRegex = /^([a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/

      if (!emailRegex.test(user.email)) {
        setError('Please provide a email adress!')
        return
      }
      const res = await signIn('credentials', {
        email: user.email,
        password: user.password,
        redirect: false,
      })

      if (res?.error) {
        console.log(res)
        setError('invalid credentials')
      } else {
        setError('')
        router.push('/dashboard')
      }
    } catch (error) {
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (status === 'authenticated' && session?.user) {
      router.push('/')
    }
  }, [status, session, router])

  return (
    <div
      className="flex justify-center items-center min-h-screen overflow-hidden bg-white relative text-right text-lg font-nian px-2 md:px-0"
      dir="rtl"
    >
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white border border-black p-8  w-full max-w-md relative z-10"
      >
        <div className="text-right mb-8">
          <Image
            src="/logo.png"
            alt="Logo"
            width={80}
            height={80}
            className="mx-auto mb-4"
          />
          <h2 className="text-3xl font-bold text-gray-800">خوش آمدید</h2>
          <p className="text-gray-600">برای ورود به حساب کاربری خود وارد شوید</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          <div>
            <label
              htmlFor="email"
              className="block text-md font-medium text-gray-700 mb-1"
            >
              ایمیل
            </label>
            <div className="relative">
              <Input
                type="email"
                name="email"
                id="email"
                placeholder="you@example.com"
                value={user.email}
                onChange={handleInputChange}
                className="pr-10 w-full rounded-none border-black text-right text-md"
                required
              />
              <Mail
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-md font-medium text-gray-700 mb-1"
            >
              رمز عبور
            </label>
            <div className="relative">
              <Input
                type="password"
                name="password"
                id="password"
                placeholder="••••••••"
                value={user.password}
                onChange={handleInputChange}
                className="pr-10 w-full rounded-none border-black text-right text-md"
                required
              />
              <Lock
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-500 text-lg flex items-center"
            >
              <AlertCircle
                size={16}
                className="ml-2"
              />
              {error}
            </motion.div>
          )}

          <Button
            variant="default"
            type="submit"
            className="w-full text-lg rounded-none bg-black hover:bg-gray-800 text-white"
            disabled={loading}
          >
            {loading ? 'در حال ورود...' : 'ورود'}
          </Button>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-lg">
              <span className="px-2 bg-white text-gray-500">یا ادامه دهید با</span>
            </div>
          </div>

          <div className="mt-6">
            <Button
              onClick={() => signIn('google')}
              className="w-full bg-white text-lg rounded-none border border-black text-black hover:bg-gray-50"
            >
              <FaGoogle className="ml-2 text-lg" />
              ورود با گوگل
            </Button>
          </div>
        </div>

        <p className="mt-8 text-center text-lg text-gray-600">
          حساب کاربری ندارید؟{' '}
          <a
            href="/signup"
            className=" font-black hover:text-gray-800 text-black mr-1"
          >
            ثبت نام
          </a>
        </p>
      </motion.div>
    </div>
  )
}

export default Login
