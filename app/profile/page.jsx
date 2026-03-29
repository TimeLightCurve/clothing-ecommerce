'use client'
import OrdersList from '@/components/OrdersList'
import SettingsComponent from '@/components/Settings'
import { Button } from '@/components/ui/button'
import { CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import Wishlist from '@/components/Wishlist'
import axios from 'axios'
import {
  Edit2,
  Heart,
  Mail,
  Save,
  Settings,
  ShieldCheck,
  ShoppingBag,
  User as UserIcon,
} from 'lucide-react'
import { signOut, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'

const ProfilePage = () => {
  const router = useRouter()
  const { data: session, update } = useSession()
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    admin: false,
    seller: false,
    image: '',
  })
  const [activeTab, setActiveTab] = useState('profile')

  useEffect(() => {
    if (session?.user) {
      setProfile({
        name: session.user.name || '',
        email: session.user.email || '',
        admin: session.user.admin || false,
        seller: session.user.seller || false,
        image: session.user.profileImage || '',
      })
    } else {
      router.push('/')
    }
  }, [session])

  const handleEdit = () => setIsEditing(true)

  const handleSave = async () => {
    setIsEditing(false)
    try {
      const res = await axios.put('/api/updateUser', {
        email: profile.email,
        name: profile.name,
        // newEmail: profile.email,
      })

      if (res.status === 200) {
        await update({
          ...session,
          user: { ...session?.user, name: profile.name, email: profile.email },
        })
        setProfile((prevProfile) => ({
          ...prevProfile,
          name: profile.name,
          email: profile.email,
        }))
        toast.success('Updated')
      } else {
        toast.error('error')
      }
    } catch (error) {
      console.log(error)
      toast.error('error')
    }
  }

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value })
  }

  const renderProfileContent = () => (
    <div className="w-full  bg-white  overflow-hidden transition-all duration-300 ">
      <CardHeader className=" p-4 sm:p-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-black">اطلاعات شخصی</h2>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-2">
        <div className="space-y-4">
          <div className="flex items-center space-x-4 space-x-reverse p-2 bg-white transition-all duration-300 ">
            <UserIcon className="text-[#535C91] w-6 h-6" />
            {isEditing ? (
              <Input
                name="name"
                value={profile.name}
                onChange={handleChange}
                className="flex-grow bg-white  px-4 py-2 transition-all duration-300 text-lg"
              />
            ) : (
              <span className="flex-grow text-lg font-medium text-gray-700">{profile.name}</span>
            )}
          </div>
          <div className="flex items-center space-x-4 space-x-reverse p-2 bg-white transition-all duration-300 ">
            <Mail className="text-[#535C91] w-6 h-6" />
            {/* {isEditing ? (
              <Input
                name="email"
                value={profile.email}
                onChange={handleChange}
                className="flex-grow bg-white  px-4 py-2 transition-all duration-300"
              />
            ) : ( */}
            <span className="flex-grow text-lg font-medium text-gray-700">{profile.email}</span>
            {/* )} */}
          </div>
          {(profile.admin || profile.seller) && (
            <div className="flex items-center space-x-4 space-x-reverse p-2 bg-white transition-all duration-300 ">
              <ShieldCheck className="text-[#535C91] w-6 h-6" />
              <span className="flex-grow text-lg font-medium text-gray-700">
                {profile.admin && 'ادمین'}
                <br />
                {profile.seller && !profile.admin && 'فروشنده'}

                {/* {!profile.admin && !profile.seller && 'کاربر'} */}
              </span>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="bg-gray-50 p-4 sm:p-6 flex justify-end">
        {isEditing ? (
          <Button
            onClick={handleSave}
            className="bg-black text-white px-6 py-3 rounded-none font-semibold flex items-center space-x-2 space-x-reverse transition-all duration-300 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
          >
            <Save className="w-5 h-5" />
            <span>ذخیره تغییرات</span>
          </Button>
        ) : (
          <Button
            onClick={handleEdit}
            className="bg-black text-white px-6 py-3 rounded-none font-semibold flex items-center space-x-2 space-x-reverse transition-all duration-300 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
          >
            <Edit2 className="w-5 h-5" />
            <span>ویرایش پروفایل</span>
          </Button>
        )}
      </CardFooter>
    </div>
  )

  const renderWishlistContent = () => <Wishlist />

  const renderSettingsContent = () => <SettingsComponent />

  if (!session) {
    return (
      <div
        className="flex justify-center items-center h-screen text-4xl font-black text-gray-600 font-nian "
        dir="rtl"
      >
        در حال بارگذاری...
      </div>
    )
  }
  console.log(profile)

  return (
    <div
      className="p-4 sm:p-8 min-h-screen font-nian text-right "
      dir="rtl"
    >
      <Toaster position="top-right" />
      <div className="flex flex-col lg:flex-row h-full gap-4 sm:gap-8">
        <div className="w-full sm:h-[52rem] lg:w-[25%] bg-white  py-4 sm:p-6 mb-4 lg:mb-0">
          <div className="mb-6 sm:mb-8 text-right">
            {/* <Avatar className="w-24 h-24 sm:w-24 sm:h-24 mx-auto mt-2 mb-4 rounded-full border-4 shadow-lg">
              <AvatarImage
                src={profile.image}
                alt={profile.name}
                className="rounded-full"
              />
              <AvatarFallback className="bg-indigo-500 text-white text-xl sm:text-2xl font-bold">
                {profile.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </AvatarFallback>
            </Avatar> */}
            <h1 className="text-2xl sm:text-3xl font-black text-gray-800 mb-2">{profile.name}</h1>
            <p className="text-gray-500 mb-2">{profile.email}</p>

            {profile.admin && (
              <span className="inline-block bg-black text-white text-sm font-semibold px-3 py-1 ">
                ادمین
              </span>
            )}
            <button
              className=" flex md:hidden w-fit h-fit px-4 py-2 bg-black text-white mt-2"
              onClick={() => {
                router.push('/')
                signOut()
              }}
            >
              خروج از حساب
            </button>
          </div>
          <nav className="md:space-y-2 flex flex-row md:flex-col">
            {[
              { id: 'profile', label: 'پروفایل', icon: UserIcon },
              { id: 'orders', label: 'سفارش‌ها', icon: ShoppingBag },
              { id: 'wishlist', label: 'علاقه‌مندی‌ها', icon: Heart },
              { id: 'settings', label: 'تنظیمات', icon: Settings },
              {
                id: 'logout',
                label: 'خروج از حساب',
                icon: UserIcon,
                onClick: () => {
                  router.push('/')
                  signOut()
                },
              },
            ].map((item) => (
              <Button
                key={item.id}
                variant={activeTab === item.id ? 'secondary' : 'ghost'}
                className={`w-full justify-start py-2 sm:py-8 px-2 bg-white hover:bg-white text-black transition-all duration-300 ${
                  activeTab === item.id
                    ? 'text-xl md:text-5xl font-black'
                    : ' text-lg md:text-2xl hover:text-gray-700 font-bold '
                }
                ${item.id === 'logout' ? 'hidden md:flex' : ''}`}
                onClick={() => {
                  if (item.onClick) {
                    item.onClick()
                  } else {
                    setActiveTab(item.id)
                  }
                }}
              >
                {/* <item.icon
                  className={`mr-2 sm:mr-3 h-4 w-4 sm:h-5 sm:w-5 ${
                    activeTab === item.id ? 'text-white' : 'text-indigo-500'
                  }`}
                /> */}
                <span className="">{item.label}</span>
                {/* <ChevronRight
                  className={`ml-auto h-4 w-4 sm:h-5 sm:w-5 ${
                    activeTab === item.id ? 'text-white' : 'text-indigo-300'
                  }`}
                /> */}
              </Button>
            ))}
          </nav>
        </div>
        <div className="w-full lg:w-[65%] overflow-y-auto pr-0 lg:pr-4">
          {activeTab === 'profile' && renderProfileContent()}
          {activeTab === 'orders' && <OrdersList />}
          {activeTab === 'wishlist' && renderWishlistContent()}
          {activeTab === 'settings' && renderSettingsContent()}
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
