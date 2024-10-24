'use client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import axios from 'axios'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  CreditCard,
  LandPlot,
  Mail,
  MapPin,
  MapPinHouse,
  Milestone,
  Store,
  User,
} from 'lucide-react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

const AnimatedBackground = () => {
  return (
    <svg
      className="absolute inset-0 w-full h-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id="grad1"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop
            offset="0%"
            stopColor="#4F46E5"
            stopOpacity="0.2"
          />
          <stop
            offset="100%"
            stopColor="#7C3AED"
            stopOpacity="0.2"
          />
        </linearGradient>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill="url(#grad1)"
      />
      {[...Array(20)].map((_, i) => (
        <motion.circle
          key={i}
          r={Math.random() * 20 + 10}
          fill="#fff"
          initial={{
            opacity: Math.random() * 0.5 + 0.1,
            x: Math.random() * 100 + '%',
            y: Math.random() * 100 + '%',
          }}
          animate={{
            x: Math.random() * 100 + '%',
            y: Math.random() * 100 + '%',
          }}
          transition={{
            duration: Math.random() * 10 + 20,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
        />
      ))}
    </svg>
  )
}

const RegisterSeller = () => {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const id = session?.user?._id
  const [seller, setSeller] = useState({
    user: id,
    name: '',
    email: '',
    city: '',
    postalCode: '',
    streetAddress: '',
    country: '',
    storeName: '',
    ibanNumber: '',
  })

  //handle the input changes aka when a user is typing something
  const handleInputChange = (event) => {
    const { name, value } = event.target
    setSeller((prevInfo) => ({ ...prevInfo, [name]: value }))
  }

  //handle the submit form
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (!seller.name || !seller.email) {
        setError('Please fill in all the fields!')
        return
      }

      const emailRegex = /^([a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/

      if (!emailRegex.test(seller.email)) {
        setError('Please provide a email adress!')
        return
      }

      //register the seller

      const putRes = await axios.put('/api/registerSeller', {
        email: seller.email,
      })

      const postRes = await axios.post('/api/registerSeller', {
        user: seller.user,
        name: seller.name,
        email: seller.email,
        city: seller.city,
        postalCode: seller.postalCode,
        streetAddress: seller.streetAddress,
        country: seller.country,
        storeName: seller.storeName,
        ibanNumber: seller.ibanNumber,
      })

      if (
        (putRes.status === 200 && postRes.status === 200) ||
        (putRes.status === 201 && postRes.status === 201)
      ) {
        console.log('Seller registered successfully!')

        // if (signInResult.error) {
        //   setError('Error signing in')
        // } else {
        //   router.push('/dashboard')
        // }
      }
    } catch (error) {
      console.log(error)
      setError(error.response?.data?.error || 'An error occured during registration')
    } finally {
      setLoading(false)
    }
  }

  //   useEffect(() => {
  //     if (status === 'authenticated' && session?.seller) {
  //       router.push('/')
  //     }
  //   }, [status, session, router])

  return (
    <div className="flex justify-center items-center min-h-screen overflow-hidden bg-blue-100 relative">
      <AnimatedBackground />
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <Image
            src="/logo.png"
            alt="Logo"
            width={80}
            height={80}
            className="mx-auto mb-4"
          />
          <h2 className="text-3xl font-bold text-gray-800">Register as a seller</h2>
          <p className="text-gray-600">Request to get started</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Full Name on Card
            </label>
            <div className="relative">
              <Input
                type="text"
                name="name"
                id="name"
                placeholder={session?.seller?.name || 'John Doe'}
                value={seller.name}
                onChange={handleInputChange}
                className="pl-10 w-full"
                required
              />
              <User
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Recipient Email
            </label>
            <div className="relative">
              <Input
                type="email"
                name="email"
                id="email"
                placeholder={session?.seller?.email || 'you@example.com'}
                value={seller.email}
                onChange={handleInputChange}
                className="pl-10 w-full"
                required
              />
              <Mail
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
            </div>
          </div>

          <div className=" grid grid-cols-2 gap-2">
            <div className=" col-span-1">
              <label
                htmlFor="city"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                City
              </label>
              <div className="relative">
                <Input
                  type="text"
                  name="city"
                  id="city"
                  placeholder="Los Angeles"
                  value={seller.city}
                  onChange={handleInputChange}
                  className="pl-10 pr-10 w-full"
                  required
                />
                <MapPin
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
              </div>
            </div>
            <div className=" col-span-1">
              <label
                htmlFor="postalCode"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Postal Code
              </label>
              <div className="relative">
                <Input
                  type="text"
                  name="postalCode"
                  id="postalCode"
                  placeholder=""
                  value={seller.postalCode}
                  onChange={handleInputChange}
                  className="pl-10 pr-10 w-full"
                  required
                />
                <Milestone
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
              </div>
            </div>
            <div className=" col-span-1">
              <label
                htmlFor="streetAddress"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Street Address
              </label>
              <div className="relative">
                <Input
                  type="text"
                  name="streetAddress"
                  id="streetAddress"
                  placeholder=""
                  value={seller.streetAddress}
                  onChange={handleInputChange}
                  className="pl-10 pr-10 w-full"
                  required
                />
                <MapPinHouse
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
              </div>
            </div>
            <div className=" col-span-1">
              <label
                htmlFor="country"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Country
              </label>
              <div className="relative">
                <Input
                  type="text"
                  name="country"
                  id="country"
                  placeholder=""
                  value={seller.country}
                  onChange={handleInputChange}
                  className="pl-10 pr-10 w-full"
                  required
                />
                <LandPlot
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
              </div>
            </div>
            <div className=" col-span-1">
              <label
                htmlFor="storeName"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Store Name
              </label>
              <div className="relative">
                <Input
                  type="text"
                  name="storeName"
                  id="storeName"
                  placeholder=""
                  value={seller.storeName}
                  onChange={handleInputChange}
                  className="pl-10 pr-10 w-full"
                  required
                />
                <Store
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
              </div>
            </div>
            <div className=" col-span-1">
              <label
                htmlFor="ibanNumber"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                IBAN number
              </label>
              <div className="relative">
                <Input
                  type="text"
                  name="ibanNumber"
                  id="ibanNumber"
                  placeholder=""
                  value={seller.ibanNumber}
                  onChange={handleInputChange}
                  className="pl-10 pr-10 w-full"
                  required
                />
                <CreditCard
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
              </div>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-500 text-sm flex items-center"
            >
              <AlertCircle
                size={16}
                className="mr-2"
              />
              {error}
            </motion.div>
          )}

          <Button
            variant="default"
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
            disabled={loading}
          >
            {loading ? 'Please Wait...' : 'Become a Seller'}
          </Button>
        </form>
      </motion.div>
    </div>
  )
}

export default RegisterSeller
