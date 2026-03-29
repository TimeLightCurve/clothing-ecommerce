'use client'

import '@/app/globals.css'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import axios from 'axios'
import { GripVertical, ImagePlus, PencilLine, Plus, SquarePen, Trash2 } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'

const EMPTY_FORM = {
  title: '',
  slug: '',
  excerpt: '',
  coverImage: '',
  author: '',
  authorRole: '',
  authorImage: '/profileblog.png',
  category: '',
  readTime: '',
  featured: false,
  publishedAt: '',
  contentBlocks: [{ type: 'paragraph', text: '' }],
}

const blockTypeOptions = [
  { value: 'paragraph', label: 'پاراگراف' },
  { value: 'subheading', label: 'زیرعنوان' },
  { value: 'image', label: 'تصویر' },
  { value: 'list', label: 'لیست' },
]

function getDateInputValue(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : ''
}

function createEmptyBlock(type) {
  if (type === 'list') {
    return { type, items: [''] }
  }

  if (type === 'image') {
    return { type, imageUrl: '', alt: '', caption: '' }
  }

  return { type, text: '' }
}

function normalizePostForForm(post) {
  return {
    title: post.title || '',
    slug: post.slug || '',
    excerpt: post.excerpt || '',
    coverImage: post.coverImage || '',
    author: post.author || '',
    authorRole: post.authorRole || '',
    authorImage: post.authorImage || '/profileblog.png',
    category: post.category || '',
    readTime: post.readTime || '',
    featured: Boolean(post.featured),
    publishedAt: getDateInputValue(post.publishedAt),
    contentBlocks:
      Array.isArray(post.contentBlocks) && post.contentBlocks.length
        ? post.contentBlocks.map((block) => ({
            ...block,
            items: Array.isArray(block.items) && block.items.length ? block.items : [''],
          }))
        : [{ type: 'paragraph', text: '' }],
  }
}

export default function BlogPostsPage() {
  const { data: session, status } = useSession()
  const [posts, setPosts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [selectedPostId, setSelectedPostId] = useState('new')
  const [form, setForm] = useState(EMPTY_FORM)
  const [uploadingTarget, setUploadingTarget] = useState('')

  const fetchPosts = async () => {
    try {
      const response = await axios.get('/api/blog/posts')
      setPosts(Array.isArray(response.data) ? response.data : [])
    } catch (error) {
      toast.error('خطا در دریافت پست های بلاگ')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!session?.user?.admin) {
      if (status !== 'loading') {
        setIsLoading(false)
      }
      return
    }

    fetchPosts()
  }, [session, status])

  const resetForm = () => {
    setSelectedPostId('new')
    setForm(EMPTY_FORM)
  }

  const selectPost = (post) => {
    setSelectedPostId(post._id)
    setForm(normalizePostForForm(post))
  }

  const updateForm = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const updateBlock = (index, updates) => {
    setForm((prev) => ({
      ...prev,
      contentBlocks: prev.contentBlocks.map((block, blockIndex) =>
        blockIndex === index ? { ...block, ...updates } : block,
      ),
    }))
  }

  const changeBlockType = (index, type) => {
    setForm((prev) => ({
      ...prev,
      contentBlocks: prev.contentBlocks.map((block, blockIndex) =>
        blockIndex === index ? createEmptyBlock(type) : block,
      ),
    }))
  }

  const addBlock = (type) => {
    setForm((prev) => ({
      ...prev,
      contentBlocks: [...prev.contentBlocks, createEmptyBlock(type)],
    }))
  }

  const removeBlock = (index) => {
    setForm((prev) => ({
      ...prev,
      contentBlocks:
        prev.contentBlocks.length === 1
          ? [{ type: 'paragraph', text: '' }]
          : prev.contentBlocks.filter((_, blockIndex) => blockIndex !== index),
    }))
  }

  const moveBlock = (index, direction) => {
    setForm((prev) => {
      const nextIndex = index + direction

      if (nextIndex < 0 || nextIndex >= prev.contentBlocks.length) {
        return prev
      }

      const nextBlocks = [...prev.contentBlocks]
      const currentBlock = nextBlocks[index]
      nextBlocks[index] = nextBlocks[nextIndex]
      nextBlocks[nextIndex] = currentBlock

      return {
        ...prev,
        contentBlocks: nextBlocks,
      }
    })
  }

  const handleImageUpload = async (target, index, event) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    try {
      setUploadingTarget(target)
      const formData = new FormData()
      formData.append('file', file)
      const response = await axios.post('/api/upload', formData)
      const filePath = response.data?.filePath || ''

      if (target === 'cover') {
        updateForm('coverImage', filePath)
      } else if (typeof index === 'number') {
        updateBlock(index, { imageUrl: filePath })
      }
    } catch (error) {
      toast.error('خطا در آپلود تصویر')
    } finally {
      setUploadingTarget('')
      event.target.value = ''
    }
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)
      const payload = {
        ...form,
        contentBlocks: form.contentBlocks.map((block) => {
          if (block.type === 'list') {
            return {
              type: block.type,
              items: block.items,
            }
          }

          if (block.type === 'image') {
            return {
              type: block.type,
              imageUrl: block.imageUrl,
              alt: block.alt,
              caption: block.caption,
            }
          }

          return {
            type: block.type,
            text: block.text,
          }
        }),
      }

      if (selectedPostId === 'new') {
        await axios.post('/api/blog/posts', payload)
        toast.success('پست جدید بلاگ ایجاد شد')
      } else {
        await axios.put(`/api/blog/posts/${selectedPostId}`, payload)
        toast.success('پست بلاگ به روز شد')
      }

      await fetchPosts()
      resetForm()
    } catch (error) {
      toast.error(error.response?.data?.error || 'خطا در ذخیره پست بلاگ')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (postId) => {
    const confirmed = window.confirm('آیا از حذف این پست مطمئن هستید؟')

    if (!confirmed) {
      return
    }

    try {
      await axios.delete(`/api/blog/posts/${postId}`)
      toast.success('پست بلاگ حذف شد')
      await fetchPosts()

      if (selectedPostId === postId) {
        resetForm()
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'خطا در حذف پست بلاگ')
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
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 bg-black px-6 py-6 text-right text-white sm:px-8">
          <h1 className="text-3xl font-black sm:text-4xl">مدیریت پست های بلاگ</h1>
          <p className="mt-2 text-base leading-8 text-white/70">
            از این بخش می‌توانید مقاله های بلاگ را اضافه کنید، ویرایش کنید، ترتیب محتوای هر پست را
            بچینید و پست ها را حذف کنید.
          </p>
        </div>

        <div className="grid gap-8 xl:grid-cols-[0.9fr,1.4fr]">
          <section className="rounded-[2rem] border border-black/10 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-xl font-black text-black">فهرست مقاله ها</h2>
              <Button
                type="button"
                onClick={resetForm}
                className="rounded-full bg-black px-4 py-2 text-white hover:bg-black/90"
              >
                <Plus className="ml-2 h-4 w-4" />
                پست جدید
              </Button>
            </div>

            <div className="space-y-4">
              {posts.map((post) => (
                <div
                  key={post._id}
                  className={`rounded-[1.5rem] border p-4 transition ${
                    selectedPostId === post._id
                      ? 'border-black bg-stone-100'
                      : 'border-black/10 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-black text-black">{post.title}</h3>
                      <p className="mt-1 text-sm text-black/50">/{post.slug}</p>
                      <p className="mt-2 text-sm leading-7 text-black/65">{post.excerpt}</p>
                      <div className="mt-3 flex flex-wrap gap-3 text-xs font-bold text-black/45">
                        <span>{post.category}</span>
                        <span>{post.readTime}</span>
                        {post.featured ? <span>منتخب</span> : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-2">
                      <Button
                        type="button"
                        onClick={() => selectPost(post)}
                        className="rounded-full bg-black px-3 py-2 text-white hover:bg-black/90"
                      >
                        <PencilLine className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        onClick={() => handleDelete(post._id)}
                        className="rounded-full bg-red-600 px-3 py-2 text-white hover:bg-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[2rem] border border-black/10 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black text-black">
                  {selectedPostId === 'new' ? 'ایجاد پست جدید' : 'ویرایش پست'}
                </h2>
                <p className="mt-1 text-sm text-black/50">
                  بلوک های محتوا را اضافه کنید و ترتیب آن ها را با دکمه های جابه جایی تنظیم کنید.
                </p>
              </div>
              <Button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="rounded-full bg-black px-6 py-3 text-white hover:bg-black/90"
              >
                <SquarePen className="ml-2 h-4 w-4" />
                {isSaving ? 'در حال ذخیره...' : 'ذخیره پست'}
              </Button>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-black text-black">عنوان پست</label>
                <Input
                  value={form.title}
                  onChange={(event) => updateForm('title', event.target.value)}
                  className="rounded-none border-black text-right focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-black text-black">اسلاگ</label>
                <Input
                  value={form.slug}
                  onChange={(event) => updateForm('slug', event.target.value)}
                  placeholder="post-5"
                  className="rounded-none border-black text-right focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-black text-black">خلاصه پست</label>
                <Textarea
                  rows={3}
                  value={form.excerpt}
                  onChange={(event) => updateForm('excerpt', event.target.value)}
                  className="rounded-none border-black text-right leading-8 focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-black text-black">دسته بندی</label>
                <Input
                  value={form.category}
                  onChange={(event) => updateForm('category', event.target.value)}
                  className="rounded-none border-black text-right focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-black text-black">زمان مطالعه</label>
                <Input
                  value={form.readTime}
                  onChange={(event) => updateForm('readTime', event.target.value)}
                  placeholder="۸ دقیقه مطالعه"
                  className="rounded-none border-black text-right focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-black text-black">نویسنده</label>
                <Input
                  value={form.author}
                  onChange={(event) => updateForm('author', event.target.value)}
                  className="rounded-none border-black text-right focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-black text-black">نقش نویسنده</label>
                <Input
                  value={form.authorRole}
                  onChange={(event) => updateForm('authorRole', event.target.value)}
                  className="rounded-none border-black text-right focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-black text-black">تاریخ انتشار</label>
                <Input
                  type="date"
                  value={form.publishedAt}
                  onChange={(event) => updateForm('publishedAt', event.target.value)}
                  className="rounded-none border-black text-right focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <div className="flex items-end">
                <label className="inline-flex items-center gap-3 text-sm font-black text-black">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(event) => updateForm('featured', event.target.checked)}
                    className="h-4 w-4 accent-black"
                  />
                  این پست مقاله منتخب باشد
                </label>
              </div>
            </div>

            <div className="mt-6 rounded-[1.5rem] border border-black/10 bg-stone-50 p-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-3 md:w-1/2">
                  <div>
                    <label className="mb-2 block text-sm font-black text-black">تصویر کاور</label>
                    <Input
                      value={form.coverImage}
                      onChange={(event) => updateForm('coverImage', event.target.value)}
                      placeholder="/uploads/example.jpg"
                      className="rounded-none border-black text-right focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-black px-5 py-3 text-white transition hover:bg-black/90">
                    <ImagePlus className="h-4 w-4" />
                    {uploadingTarget === 'cover' ? 'در حال آپلود...' : 'آپلود تصویر کاور'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) => handleImageUpload('cover', undefined, event)}
                    />
                  </label>
                </div>

                <div className="relative h-56 overflow-hidden rounded-[1.25rem] border border-black/10 bg-white md:w-72">
                  {form.coverImage ? (
                    <Image
                      src={form.coverImage}
                      alt={form.title || 'کاور مقاله'}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-black/40">
                      پیش نمایش تصویر کاور
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-8">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <h3 className="text-lg font-black text-black">بخش های محتوا</h3>
                {blockTypeOptions.map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    onClick={() => addBlock(option.value)}
                    className="rounded-full bg-black px-4 py-2 text-white hover:bg-black/90"
                  >
                    <Plus className="ml-2 h-4 w-4" />
                    {option.label}
                  </Button>
                ))}
              </div>

              <div className="space-y-5">
                {form.contentBlocks.map((block, index) => (
                  <div
                    key={`${block.type}-${index}`}
                    className="rounded-[1.5rem] border border-black/10 bg-stone-50 p-4"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="rounded-full bg-black px-3 py-1 text-xs font-black text-white">
                          بلوک {index + 1}
                        </span>
                        <div className="flex items-center gap-2 text-black/50">
                          <GripVertical className="h-4 w-4" />
                          <span className="text-xs">جابه جایی</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <select
                          value={block.type}
                          onChange={(event) => changeBlockType(index, event.target.value)}
                          className="h-10 rounded-none border border-black px-3 text-sm"
                        >
                          {blockTypeOptions.map((option) => (
                            <option
                              key={option.value}
                              value={option.value}
                            >
                              {option.label}
                            </option>
                          ))}
                        </select>
                        <Button
                          type="button"
                          onClick={() => moveBlock(index, -1)}
                          className="rounded-full bg-black px-3 py-2 text-white hover:bg-black/90"
                        >
                          بالا
                        </Button>
                        <Button
                          type="button"
                          onClick={() => moveBlock(index, 1)}
                          className="rounded-full bg-black px-3 py-2 text-white hover:bg-black/90"
                        >
                          پایین
                        </Button>
                        <Button
                          type="button"
                          onClick={() => removeBlock(index)}
                          className="rounded-full bg-red-600 px-3 py-2 text-white hover:bg-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {(block.type === 'paragraph' || block.type === 'subheading') && (
                      <Textarea
                        rows={block.type === 'paragraph' ? 5 : 2}
                        value={block.text || ''}
                        onChange={(event) => updateBlock(index, { text: event.target.value })}
                        className="rounded-none border-black text-right leading-8 focus-visible:ring-0 focus-visible:ring-offset-0"
                      />
                    )}

                    {block.type === 'image' && (
                      <div className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2">
                          <Input
                            value={block.imageUrl || ''}
                            onChange={(event) =>
                              updateBlock(index, { imageUrl: event.target.value })
                            }
                            placeholder="/uploads/example.jpg"
                            className="rounded-none border-black text-right focus-visible:ring-0 focus-visible:ring-offset-0"
                          />
                          <Input
                            value={block.alt || ''}
                            onChange={(event) => updateBlock(index, { alt: event.target.value })}
                            placeholder="متن جایگزین تصویر"
                            className="rounded-none border-black text-right focus-visible:ring-0 focus-visible:ring-offset-0"
                          />
                        </div>
                        <Textarea
                          rows={2}
                          value={block.caption || ''}
                          onChange={(event) => updateBlock(index, { caption: event.target.value })}
                          placeholder="کپشن تصویر"
                          className="rounded-none border-black text-right leading-8 focus-visible:ring-0 focus-visible:ring-offset-0"
                        />
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-black px-5 py-3 text-white transition hover:bg-black/90">
                          <ImagePlus className="h-4 w-4" />
                          {uploadingTarget === `block-${index}` ? 'در حال آپلود...' : 'آپلود تصویر'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(event) => handleImageUpload(`block-${index}`, index, event)}
                          />
                        </label>
                        <div className="relative h-56 overflow-hidden rounded-[1.25rem] border border-black/10 bg-white">
                          {block.imageUrl ? (
                            <Image
                              src={block.imageUrl}
                              alt={block.alt || 'تصویر محتوا'}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-sm text-black/40">
                              پیش نمایش تصویر محتوا
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {block.type === 'list' && (
                      <Textarea
                        rows={6}
                        value={(block.items || []).join('\n')}
                        onChange={(event) =>
                          updateBlock(index, {
                            items: event.target.value.split('\n'),
                          })
                        }
                        placeholder={'هر خط یک آیتم از لیست است'}
                        className="rounded-none border-black text-right leading-8 focus-visible:ring-0 focus-visible:ring-offset-0"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
