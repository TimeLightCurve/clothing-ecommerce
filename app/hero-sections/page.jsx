'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  DEFAULT_HERO_SECTIONS,
  HERO_SECTION_SLOTS,
  normalizeHeroSections,
} from '@/utils/hero/defaultHeroConfig'
import axios from 'axios'
import { ImagePlus } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'

const slotLabels = {
  primary: 'تصویر اصلی هیرو',
  secondaryLeft: 'تصویر دوم هیرو',
  secondaryRight: 'تصویر سوم هیرو',
}

function getSectionBySlot(sections, slot) {
  return sections.find((section) => section.slot === slot)
}

export default function HeroSectionsPage() {
  const { data: session, status } = useSession()
  const [sections, setSections] = useState(DEFAULT_HERO_SECTIONS)
  const [availableEvents, setAvailableEvents] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [uploadingSlot, setUploadingSlot] = useState('')

  useEffect(() => {
    if (!session?.user?.admin) {
      if (status !== 'loading') {
        setIsLoading(false)
      }
      return
    }

    const fetchHeroConfig = async () => {
      try {
        const response = await axios.get('/api/hero')
        setSections(normalizeHeroSections(response.data?.sections || DEFAULT_HERO_SECTIONS))
        setAvailableEvents(
          Array.isArray(response.data?.availableEvents) ? response.data.availableEvents : [],
        )
      } catch (error) {
        toast.error('خطا در دریافت اطلاعات هیرو')
      } finally {
        setIsLoading(false)
      }
    }

    fetchHeroConfig()
  }, [session, status])

  const mergedEventOptions = useMemo(() => {
    return [...new Set([...availableEvents, ...sections.map((section) => section.eventName)])]
      .map((item) => item?.trim())
      .filter(Boolean)
      .sort((firstItem, secondItem) => firstItem.localeCompare(secondItem, 'fa'))
  }, [availableEvents, sections])

  const updateSection = (slot, updates) => {
    setSections((prevSections) =>
      prevSections.map((section) => (section.slot === slot ? { ...section, ...updates } : section)),
    )
  }

  const handleImageUpload = async (slot, event) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    try {
      setUploadingSlot(slot)
      const formData = new FormData()
      formData.append('file', file)
      const response = await axios.post('/api/upload', formData)
      updateSection(slot, { imageUrl: response.data.filePath })
    } catch (error) {
      toast.error('خطا در آپلود تصویر')
    } finally {
      setUploadingSlot('')
      event.target.value = ''
    }
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)
      await axios.put('/api/hero', {
        sections: sections.map((section) => ({
          ...section,
          titleLines: section.slot === 'primary' ? section.titleLines : [],
        })),
      })
      toast.success('تنظیمات هیرو ذخیره شد')
    } catch (error) {
      toast.error(error.response?.data?.error || 'خطا در ذخیره تنظیمات هیرو')
    } finally {
      setIsSaving(false)
    }
  }

  if (status === 'loading' || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center font-nian">
        در حال بارگذاری...
      </div>
    )
  }

  if (!session?.user?.admin) {
    return (
      <div
        className="flex min-h-screen items-center justify-center px-4 font-nian"
        dir="rtl"
      >
        <div className="rounded-3xl border border-black/10 bg-white px-8 py-10 text-center shadow-xl">
          <p className="text-lg text-black/70">این بخش فقط برای مدیران قابل دسترسی است.</p>
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen bg-gray-50 px-4 py-10 font-nian sm:px-8 lg:px-16"
      dir="rtl"
    >
      <Toaster position="top-right" />
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 bg-black px-6 py-6 text-right text-white sm:px-8">
          <h1 className="text-3xl font-black sm:text-4xl">مدیریت تصاویر هیرو</h1>
          <p className="mt-2 text-base leading-8 text-white/70">
            تصاویر سه بخش هیرو، عنوان لینک، ایونت مقصد و تیتر بزرگ تصویر اول را از این بخش مدیریت
            کنید.
          </p>
        </div>

        <div className="space-y-6">
          {HERO_SECTION_SLOTS.map((slot) => {
            const section = getSectionBySlot(sections, slot)

            if (!section) {
              return null
            }

            return (
              <div
                key={slot}
                className="rounded-[2rem] border border-black/10 bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="grid gap-6 lg:grid-cols-[1.1fr,1fr]">
                  <div>
                    <p className="text-sm font-black text-stone-500">{slotLabels[slot]}</p>
                    <div className="relative mt-4 h-72 overflow-hidden rounded-[1.5rem] bg-stone-100">
                      {section.imageUrl ? (
                        <Image
                          src={section.imageUrl}
                          alt={section.linkTitle || slotLabels[slot]}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-stone-400">
                          تصویری انتخاب نشده است.
                        </div>
                      )}
                    </div>
                    <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-black px-5 py-3 text-white transition hover:bg-black/90">
                      <ImagePlus className="h-4 w-4" />
                      {uploadingSlot === slot ? 'در حال آپلود...' : 'آپلود تصویر'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) => handleImageUpload(slot, event)}
                      />
                    </label>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="mb-2 block text-sm font-black text-black">عنوان لینک</label>
                      <Input
                        value={section.linkTitle}
                        onChange={(event) => updateSection(slot, { linkTitle: event.target.value })}
                        placeholder="مثلاً فستیویال زمستانه"
                        className="rounded-none border-black text-right focus-visible:ring-0 focus-visible:ring-offset-0"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-black text-black">ایونت مقصد</label>
                      <Input
                        list={`hero-events-${slot}`}
                        value={section.eventName}
                        onChange={(event) => updateSection(slot, { eventName: event.target.value })}
                        placeholder="ایونت را انتخاب یا وارد کنید"
                        className="rounded-none border-black text-right focus-visible:ring-0 focus-visible:ring-offset-0"
                      />
                      <datalist id={`hero-events-${slot}`}>
                        {mergedEventOptions.map((eventName) => (
                          <option
                            key={`${slot}-${eventName}`}
                            value={eventName}
                          />
                        ))}
                      </datalist>
                      <p className="mt-2 text-xs text-stone-500">
                        می‌توانید از ایونت‌های موجود انتخاب کنید یا یک ایونت جدید تایپ کنید.
                      </p>
                    </div>

                    {slot === 'primary' && (
                      <div>
                        <label className="mb-2 block text-sm font-black text-black">
                          تیتر بزرگ تصویر اول
                        </label>
                        <Textarea
                          value={section.titleLines.join('\n')}
                          onChange={(event) =>
                            updateSection(slot, {
                              titleLines: event.target.value
                                .split('\n')
                                .map((item) => item.trim())
                                .filter(Boolean),
                            })
                          }
                          rows={6}
                          placeholder={
                            'هر خط یک بخش جدا از تیتر خواهد بود\nمثلاً:\nکالکشن 2026\nاوتیس\nدر انتظار شماست'
                          }
                          className="rounded-none border-black text-right leading-8 focus-visible:ring-0 focus-visible:ring-offset-0"
                        />
                        <p className="mt-2 text-xs text-stone-500">
                          با زدن Enter هر خط به صورت یک بخش جداگانه روی تصویر نمایش داده می‌شود.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-8 flex justify-start">
          <Button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="rounded-full bg-black px-8 py-3 text-white hover:bg-black/90"
          >
            {isSaving ? 'در حال ذخیره...' : 'ذخیره تنظیمات هیرو'}
          </Button>
        </div>
      </div>
    </div>
  )
}
