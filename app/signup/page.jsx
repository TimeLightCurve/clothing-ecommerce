'use client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import axios from 'axios'
import { motion } from 'framer-motion'
import { AlertCircle, Eye, EyeOff, Lock, Mail, User } from 'lucide-react'
import { signIn, useSession } from 'next-auth/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FaGoogle } from 'react-icons/fa'

const Signup = () => {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [user, setUser] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleInputChange = (event) => {
    const { name, value } = event.target
    setUser((prevInfo) => ({ ...prevInfo, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (!user.name || !user.email || !user.password || !user.confirmPassword) {
        setError('لطفاً تمام فیلدها را پر کنید')
        return
      }

      const emailRegex = /^([a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/

      if (!emailRegex.test(user.email)) {
        setError('لطفاً یک ایمیل معتبر وارد کنید')
        return
      }

      if (user.password !== user.confirmPassword) {
        setError('رمز عبور و تأیید آن باید یکسان باشند')
        return
      }

      const res = await axios.post('/api/register', {
        name: user.name,
        email: user.email,
        password: user.password,
      })

      if (res.status === 200 || res.status === 201) {
        const signInResult = await signIn('credentials', {
          email: user.email,
          password: user.password,
          redirect: false,
        })

        if (signInResult.error) {
          setError('خطا در ورود به حساب')
        } else {
          router.push('/dashboard')
        }
      }
    } catch (error) {
      console.log(error)
      setError(error.response?.data?.error || 'خطا در هنگام ثبت نام رخ داد')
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
      className="flex justify-center items-center min-h-screen overflow-hidden bg-white relative text-right font-nian"
      dir="rtl"
    >
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white border border-black p-8 w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <Image
            src="/logo.png"
            alt="Logo"
            width={80}
            height={80}
            className="mx-auto mb-4"
          />
          <h2 className="text-3xl font-bold text-gray-800">ایجاد حساب کاربری</h2>
          <p className="text-gray-600">برای شروع ثبت نام کنید</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          <div>
            <label
              htmlFor="name"
              className="block text-md font-medium text-gray-700 mb-1"
            >
              نام کامل
            </label>
            <div className="relative">
              <Input
                type="text"
                name="name"
                id="name"
                placeholder="مثلاً علی رضایی"
                value={user.name}
                onChange={handleInputChange}
                className="pr-10 w-full text-md rounded-none border-black text-right"
                required
              />
              <User
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
            </div>
          </div>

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
                className="pr-10 w-full text-md rounded-none border-black text-right"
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
                type={showPassword ? 'text' : 'password'}
                name="password"
                id="password"
                placeholder="••••••••"
                value={user.password}
                onChange={handleInputChange}
                className="pr-10 pl-10 text-md w-full rounded-none border-black text-right"
                required
              />
              <Lock
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-md font-medium text-gray-700 mb-1"
            >
              تأیید رمز عبور
            </label>
            <div className="relative">
              <Input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                id="confirmPassword"
                placeholder="••••••••"
                value={user.confirmPassword}
                onChange={handleInputChange}
                className="pr-10 pl-10 text-md w-full rounded-none border-black text-right"
                required
              />
              <Lock
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-500 text-md flex items-center"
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
            className="w-full text-lg font-black rounded-none py-6 bg-black hover:bg-gray-800 text-white"
            disabled={loading}
          >
            {loading ? 'در حال ثبت نام...' : 'ثبت نام'}
          </Button>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-md">
              <span className="px-2 bg-white text-gray-500">یا با این روش ادامه دهید</span>
            </div>
          </div>

          <div className="mt-6">
            <Button
              onClick={() => signIn('google')}
              className="w-full text-lg font-black py-6 bg-white rounded-none border border-black text-black hover:bg-gray-50"
            >
              <FaGoogle className="ml-2" />
              ثبت نام با گوگل
            </Button>
          </div>
        </div>

        <p className="mt-8 text-center text-lg text-gray-600">
          حساب کاربری دارید؟{' '}
          <a
            href="/login"
            className="font-black text-xl text-black hover:text-gray-800"
          >
            ورود
          </a>
        </p>
      </motion.div>
    </div>
  )
}

export default Signup
