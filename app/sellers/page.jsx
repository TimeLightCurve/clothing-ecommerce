'use client'

import '@/app/globals.css'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table } from '@radix-ui/themes'
import axios from 'axios'
import { Plus, UserPlus, UserRoundX, X } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

export default function Sellers() {
  const { data: session, status } = useSession()
  const [sellerList, setSellerList] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sellerMode, setSellerMode] = useState('existing')
  const [sellerForm, setSellerForm] = useState({
    name: '',
    email: '',
    password: '',
  })

  const fetchSellerList = async () => {
    if (session) {
      try {
        const res = await axios.get('/api/sellers')
        if (res) setSellerList(res.data)
      } catch (error) {
        toast.error('خطا در دریافت فهرست فروشندگان')
        console.log(error)
      } finally {
        setIsLoading(false)
      }
    }
  }

  useEffect(() => {
    if (session) {
      fetchSellerList()
    } else if (status !== 'loading') {
      setIsLoading(false)
    }
  }, [session, status])

  const closeModal = () => {
    setIsModalOpen(false)
    setSellerMode('existing')
    setSellerForm({
      name: '',
      email: '',
      password: '',
    })
  }

  const handleFormChange = (event) => {
    const { name, value } = event.target
    setSellerForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleAddSeller = async (event) => {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    try {
      setIsSubmitting(true)

      const payload =
        sellerMode === 'new'
          ? {
              mode: 'new',
              name: sellerForm.name.trim(),
              email: sellerForm.email.trim(),
              password: sellerForm.password,
            }
          : {
              mode: 'existing',
              email: sellerForm.email.trim(),
            }

      const response = await axios.post('/api/sellers', payload)

      toast.success(response.data?.message || 'فروشنده با موفقیت اضافه شد')
      closeModal()
      await fetchSellerList()
    } catch (error) {
      toast.error(error.response?.data?.error || 'خطا در افزودن فروشنده')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRemoveSeller = async (seller) => {
    const confirmed = window.confirm(
      'آیا مطمئن هستید که می‌خواهید این کاربر را از حالت فروشنده خارج کنید؟',
    )

    if (!confirmed) {
      return
    }

    try {
      await axios.delete('/api/sellers', {
        data: {
          sellerId: seller._id,
          userId: seller.user?._id,
          email: seller.email,
        },
      })

      toast.success('فروشنده با موفقیت حذف شد')
      await fetchSellerList()
    } catch (error) {
      toast.error(error.response?.data?.error || 'خطا در حذف فروشنده')
    }
  }

  if (status === 'loading' || isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-32 w-32 animate-spin rounded-full border-b-4 border-t-4 border-black"></div>
      </div>
    )
  }

  if (!session) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-gray-100 px-4 text-right font-nian"
        dir="rtl"
      >
        <div className="w-full max-w-xl rounded-3xl border border-black/10 bg-white p-8 shadow-xl">
          <p className="text-lg text-black/70">برای مشاهده این بخش باید وارد حساب کاربری شوید.</p>
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen w-full bg-gray-50 px-4 py-10 text-right font-nian sm:px-8 lg:px-16"
      dir="rtl"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 overflow-hidden ">
        <div className="border-b border-black/10 bg-black px-6 py-5 md:py-7 mb-6 text-right sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-black text-white sm:text-4xl">فهرست فروشندگان</h1>
              <p className="mt-2 text-lg text-white/70 sm:text-base">
                فروشنده‌ها برای افزودن و مدیریت محصولات در سایت.
              </p>
            </div>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-none bg-white px-5 py-2 text-black hover:bg-white/90"
            >
              <Plus className="h-4 w-4" />
              افزودن فروشنده
            </Button>
          </div>
        </div>
        <Table.Root
          size={3}
          className="h-fit w-full rounded-none text-right"
          dir="rtl"
        >
          <Table.Header className="bg-black text-base md:text-lg">
            <Table.Row>
              <Table.ColumnHeaderCell className="text-right text-white w-8 md:w-auto md:min-w-16">
                عملیات
              </Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell className="text-right text-white w-8 md:w-auto text-wrap text-sm md:text-lg md:min-w-16">
                تعداد محصولات
              </Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell className="text-right text-white min-w-16 md:min-w-16">
                ایمیل
              </Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell className="text-right text-white min-w-16 md:min-w-16">نام</Table.ColumnHeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body className="rounded-none bg-white">
            {sellerList && sellerList.length > 0 ? (
              sellerList.map((seller) => (
                <Table.Row
                  key={seller._id}
                  className="border-b border-black/10 transition-colors text-lg odd:bg-white even:bg-gray-50 hover:bg-black/5 min-w-10 md:min-w-16"
                >
                  <Table.Cell className="text-right text-black/80 w-8  md:min-w-16">
                    <Button
                      type="button"
                      onClick={() => handleRemoveSeller(seller)}
                      className="inline-flex items-center gap-2 rounded-none bg-black px-2 md:px-4 py-2 text-white hover:bg-black/80"
                    >
                      <UserRoundX className="hidden md:flex h-4 w-4" />
                      حذف فروشنده
                    </Button>
                  </Table.Cell>
                  <Table.Cell className="text-right text-black/80 text-lg md:text-xl font-bold w-8 md:w-auto md:min-w-16">
                    {seller.products?.length || 0}
                  </Table.Cell>
                  <Table.Cell className="text-right text-black/80 min-w-16 md:min-w-16">
                    {seller.email || seller.user?.email || '-'}
                  </Table.Cell>
                  <Table.RowHeaderCell className="text-right text-black min-w-10 md:min-w-16">
                    {seller.name}
                  </Table.RowHeaderCell>
                </Table.Row>
              ))
            ) : (
              <Table.Row>
                <Table.Cell
                  colSpan={4}
                  className="py-10 text-center text-black/50"
                >
                  اطلاعات فروشندگان در دسترس نیست.
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Root>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          dir="rtl"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-black/10 bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-black">افزودن فروشنده</h2>
                <p className="mt-2 text-lg text-black/60">
                  می‌توانید یک کاربر موجود را فروشنده کنید یا یک کاربر جدید بسازید.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-full border border-black/10 p-2 text-black/60 transition-colors hover:bg-black/5 hover:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-5 flex rounded-full border border-black/10 bg-gray-100 p-1">
              <button
                type="button"
                onClick={() => setSellerMode('existing')}
                className={`flex-1 rounded-full px-4 py-2 text-lg font-semibold transition-colors ${
                  sellerMode === 'existing' ? 'bg-black text-white' : 'text-black/60'
                }`}
              >
                فروشنده موجود
              </button>
              <button
                type="button"
                onClick={() => setSellerMode('new')}
                className={`flex-1 rounded-full px-4 py-2 text-lg font-semibold transition-colors ${
                  sellerMode === 'new' ? 'bg-black text-white' : 'text-black/60'
                }`}
              >
                کاربر جدید
              </button>
            </div>

            <form
              onSubmit={handleAddSeller}
              className="space-y-4"
            >
              {sellerMode === 'new' && (
                <div>
                  <label className="mb-2 block text-lg font-medium text-black">نام</label>
                  <Input
                    name="name"
                    value={sellerForm.name}
                    onChange={handleFormChange}
                    placeholder="نام و نام خانوادگی"
                    className="border-black/10 text-right"
                    required
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-lg font-medium text-black">ایمیل</label>
                <Input
                  name="email"
                  type="email"
                  value={sellerForm.email}
                  onChange={handleFormChange}
                  placeholder="seller@example.com"
                  className="border-black/10 text-right"
                  required
                />
              </div>

              {sellerMode === 'new' && (
                <div>
                  <label className="mb-2 block text-lg font-medium text-black">رمز عبور</label>
                  <Input
                    name="password"
                    type="password"
                    value={sellerForm.password}
                    onChange={handleFormChange}
                    placeholder="رمز عبور اولیه"
                    className="border-black/10 text-right"
                    required
                  />
                </div>
              )}

              {/* <p className="text-base text-black/50">
                اطلاعات فروشگاه، آدرس و شماره شبا برای فروشنده ثبت نمی‌شود و می‌تواند خالی بماند.
              </p> */}

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  type="button"
                  onClick={closeModal}
                  className="rounded-none border border-black bg-white px-5 py-2 text-black hover:bg-black/5"
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-none bg-black px-5 py-2 text-white hover:bg-black/80"
                >
                  <UserPlus className="h-4 w-4" />
                  {isSubmitting ? 'در حال ذخیره...' : 'ثبت فروشنده'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
