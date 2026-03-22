import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import axios from 'axios'
import { Bell, Lock, User, XCircle } from 'lucide-react'
import { signOut, useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

const Settings = () => {
  const { data: session, update } = useSession()
  const [personalInfo, setPersonalInfo] = useState({
    name: '',
    email: '',
    phone: '',
  })
  const [password, setPassword] = useState({
    current: '',
    new: '',
    confirm: '',
  })

  const [communicationPrefs, setCommunicationPrefs] = useState({
    orderUpdates: false,
    promotions: false,
  })
  const [isLoading, setIsLoading] = useState(false)
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [preferencesChanged, setPreferencesChanged] = useState(false)

  useEffect(() => {
    // try {
    const fetchUserData = async () => {
      const res = await axios.get('/api/user-data')
      const userData = res.data
      setPersonalInfo({
        name: userData.name || '',
        email: userData.email || '',
        phone: userData.phone || '',
      })
    }
    // } catch (error) {
    //   console.log(error);
    // }
    try {
      fetchUserData()
    } catch (error) {
      console.log(error)
    }
  }, [])

  const handlePasswordChange = (e) => {
    setPassword({ ...password, [e.target.name]: e.target.value })
  }

  const handlOtisunicationPrefsChange = (key) => {
    setCommunicationPrefs((prev) => {
      const newPref = { ...prev, [key]: !prev[key] }
      setPreferencesChanged(true)
      return newPref
    })
  }

  const changePassword = async () => {
    if (password.new !== password.confirm) {
      toast.error('Enter the same password twice')
      return
    }
    setIsLoading(true)
    try {
      const res = await axios.post('/api/change-password', {
        currentPassword: password.current,
        newPassword: password.new,
      })
      toast.success('password has been changed')
      setShowPasswordForm(false)
    } catch (error) {
      console.log(error)
    } finally {
      setIsLoading(false)
    }
  }

  const saveNotificationPreferences = async () => {
    setIsLoading(true)
    try {
      const res = await axios.post('/api/update-notification-preferences', communicationPrefs)
      if (res.status === 200) {
        await update({
          ...session,
          user: {
            ...session?.user,
            notificationPreferences: communicationPrefs,
          },
        })
        setPreferencesChanged(false)
      } else {
        throw new Error('failed to update preferences')
      }
    } catch (error) {
      console.log(error)
    } finally {
      setIsLoading(false)
    }
  }

  const deleteAccount = async () => {
    if (window.confirm('Are you sure you want do DELETE your account. This is not Recoverable!')) {
      setIsLoading(true)
      try {
        const res = await axios.delete('/api/delete-account')
        if (res.status === 200) {
          toast.success('Account deleted')
          signOut({ callbackUrl: '/' })
        } else {
          throw new Error('Failed to delete account')
        }
      } catch (error) {
        console.log(error)
      } finally {
        setIsLoading(false)
      }
    }
  }

  return (
    <>
      <style jsx>{`
        @media (max-width: 639px) {
          .tab-text {
            display: none;
          }
        }
      `}</style>
      <div
        className="w-full max-w-4xl mx-auto overflow-hidden transition-all duration-300  text-right"
        dir="rtl"
      >
        <div className="bg-black rounded-none p-6 border-b border-gray-200">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">تنظیمات حساب کاربری</h2>
        </div>
        <Tabs
          defaultValue="personal-info"
          className="w-full "
        >
          <TabsList
            dir="rtl"
            className="grid w-full h-16 rounded-none grid-cols-4 bg-gray-100 p-2"
          >
            <TabsTrigger
              value="personal-info"
              className="data-[state=active]:bg-white rounded-none shadow-none border-none flex items-center justify-center py-2"
            >
              <User className="w-5 h-5 ml-2" />
              <span className="tab-text text-lg">اطلاعات شخصی</span>
            </TabsTrigger>
            <TabsTrigger
              value="security"
              className="data-[state=active]:bg-white rounded-none shadow-none border-none flex items-center justify-center py-2"
            >
              <Lock className="w-5 h-5 ml-2" />
              <span className="tab-text text-lg">امنیت</span>
            </TabsTrigger>
            <TabsTrigger
              value="preferences"
              className="data-[state=active]:bg-white rounded-none shadow-none border-none flex items-center justify-center py-2"
            >
              <Bell className="w-5 h-5 ml-2" />
              <span className="tab-text text-lg">ترجیحات</span>
            </TabsTrigger>
            <TabsTrigger
              value="close-account"
              className="data-[state=active]:bg-white rounded-none shadow-none border-none flex items-center justify-center py-2"
            >
              <XCircle className="w-5 h-5 ml-2" />
              <span className="tab-text text-lg">حذف حساب</span>
            </TabsTrigger>
          </TabsList>

          <CardContent className="p-6">
            <TabsContent value="personal-info">
              <h3 className="text-xl font-semibold mb-4">اطلاعات شخصی</h3>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                <div>
                  <label className="block text-lg font-medium text-gray-700 mb-1">نام کامل</label>
                  <Input
                    value={personalInfo.name}
                    readOnly
                    className="bg-gray-50 text-right text-lg"
                  />
                </div>
                <div>
                  <label className="block text-base font-medium text-gray-700 mb-1">ایمیل</label>
                  {/* <Input
                    value={personalInfo.email}
                    readOnly
                    className="bg-gray-50 text-right"
                  /> */}
                  <span className="text-lg">{personalInfo.email}</span>
                </div>
              </div>
              <p className="text-base text-gray-500 mt-4">
                برای به‌روزرسانی اطلاعات شخصی، لطفاً با پشتیبانی مشتریان تماس بگیرید یا به بخش{' '}
                <span className="font-bold">پروفایل</span> بروید.
              </p>
            </TabsContent>

            <TabsContent value="security">
              <h3 className="text-xl font-semibold mb-4">تنظیمات امنیتی</h3>
              <div className="relative">
                {!showPasswordForm ? (
                  <div
                    className="border border-gray-300 p-4 text-center cursor-pointer hover:bg-gray-50 transition-colors duration-200"
                    onClick={() => setShowPasswordForm(true)}
                  >
                    برای تغییر رمز عبور کلیک کنید
                  </div>
                ) : (
                  <div className="space-y-4 text-lg">
                    <Input
                      name="current"
                      value={password.current}
                      onChange={handlePasswordChange}
                      placeholder="رمز عبور فعلی"
                      type="password"
                      className="text-right text-lg"
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        name="new"
                        value={password.new}
                        onChange={handlePasswordChange}
                        placeholder="رمز عبور جدید"
                        type="password"
                        className="text-right text-lg"
                      />
                      <Input
                        name="confirm"
                        value={password.confirm}
                        onChange={handlePasswordChange}
                        placeholder="تأیید رمز عبور جدید"
                        type="password"
                        className="text-right text-lg"
                      />
                    </div>
                    <div className="flex justify-between items-center flex-row-reverse">
                      <Button
                        onClick={changePassword}
                        className="border bg-black text-white rounded-none text-lg"
                        disabled={isLoading}
                      >
                        {isLoading ? 'در حال تغییر رمز عبور...' : 'تغییر رمز عبور'}
                      </Button>
                      <Button
                        onClick={() => setShowPasswordForm(false)}
                        className="text-black border border-black rounded-none hover:text-gray-700 text-lg"
                        variant="ghost"
                      >
                        لغو
                      </Button>
                    </div>
                    <p className="text-base text-gray-600">
                      توجه: اگر با گوگل یا هر ارائه‌دهنده خارجی وارد شده‌اید، امکان تغییر رمز عبور
                      وجود ندارد.
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="preferences">
              <h3 className="text-xl font-semibold mb-4">تنظیمات اعلان‌ها</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50">
                  <span className="text-lg font-medium text-gray-700">
                    دریافت به‌روزرسانی سفارش‌ها
                  </span>
                  <Switch
                    checked={communicationPrefs.orderUpdates}
                    onCheckedChange={() => handlOtisunicationPrefsChange('orderUpdates')}
                  />
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50">
                  <span className="text-lg font-medium text-gray-700">
                    دریافت ایمیل‌های تبلیغاتی
                  </span>
                  <Switch
                    checked={communicationPrefs.promotions}
                    onCheckedChange={() => handlOtisunicationPrefsChange('promotions')}
                  />
                </div>
                {preferencesChanged && (
                  <Button
                    onClick={saveNotificationPreferences}
                    className="mt-4 w-full md:w-auto bg-[#535C91] text-white"
                    disabled={isLoading}
                  >
                    {isLoading ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                  </Button>
                )}
              </div>
            </TabsContent>

            <TabsContent value="close-account">
              <h3 className="text-xl font-semibold mb-4 text-red-600">حذف حساب</h3>
              <p className="text-lg text-gray-700 mb-4">
                حذف حساب دائمی است. تمام اطلاعات شما برای همیشه حذف خواهد شد.
              </p>
              <Button
                variant="destructive"
                onClick={deleteAccount}
                className="w-full md:w-auto text-lg"
                disabled={isLoading}
              >
                {isLoading ? 'در حال حذف حساب...' : 'حذف حساب'}
              </Button>
            </TabsContent>
          </CardContent>
        </Tabs>
      </div>
    </>
  )
}

export default Settings
