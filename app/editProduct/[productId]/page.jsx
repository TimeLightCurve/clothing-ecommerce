'use client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import axios from 'axios'
import { CirclePlus, MinusCircle, X } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
const createSize = (label = '', inStock = true) => ({ id: uid(), label, inStock })
const createProp = (key = '', value = '') => ({ id: uid(), key, value })

const SliderProductPicker = ({ label, selected, setSelected, allProducts, currentProductId }) => {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const results =
    query.length >= 2
      ? allProducts
          .filter(
            (p) =>
              p._id !== currentProductId &&
              !selected.some((s) => s._id === p._id) &&
              p.name.toLowerCase().includes(query.toLowerCase()),
          )
          .slice(0, 8)
      : []

  return (
    <div>
      <label className="block text-md font-medium text-gray-700 mb-1">
        {label} <span className="text-md text-gray-400">(اختیاری)</span>
      </label>
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {selected.map((p) => (
            <span
              key={p._id}
              className="bg-gray-100 text-gray-800 text-md px-3 py-1 rounded-full flex items-center gap-2"
            >
              {p.displayImage && (
                <Image
                  src={p.displayImage}
                  alt=""
                  width={20}
                  height={20}
                  className="h-5 w-5 rounded-full object-cover"
                />
              )}
              <span className="max-w-[150px] truncate">{p.name}</span>
              <button
                type="button"
                onClick={() => setSelected((prev) => prev.filter((s) => s._id !== p._id))}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
      <div
        ref={wrapRef}
        className="relative"
      >
        <Input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          placeholder="جستجوی محصول..."
        />
        {open && results.length > 0 && (
          <div className="absolute z-10 mt-1 w-full max-h-60 overflow-y-auto bg-white border border-gray-200 rounded-md shadow-lg">
            {results.map((p) => (
              <button
                key={p._id}
                type="button"
                className="flex items-center gap-3 w-full px-3 py-2 text-base text-right hover:bg-gray-50 transition"
                onClick={() => {
                  setSelected((prev) => [...prev, p])
                  setQuery('')
                  setOpen(false)
                }}
              >
                {p.displayImage && (
                  <Image
                    src={p.displayImage}
                    alt=""
                    width={32}
                    height={32}
                    className="h-8 w-8 rounded object-cover flex-shrink-0"
                  />
                )}
                <span className="truncate">{p.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const EditProduct = ({ params }) => {
  const { data: session } = useSession()
  const { productId } = params
  const router = useRouter()

  const [product, setProduct] = useState({
    name: '',
    slugName: '',
    brand: '',
    type: 'men',
    price: 0,
    originalPrice: 0,
    colorName: '',
    color: '',
    displayImage: '',
    description: '',
    images: [],
  })
  const [categories, setCategories] = useState([])
  const [events, setEvents] = useState([])
  const [sizes, setSizes] = useState([])
  const [properties, setProperties] = useState([])
  const [styleWith, setStyleWith] = useState([])
  const [similarProducts, setSimilarProducts] = useState([])
  const [alsoBought, setAlsoBought] = useState([])
  const [allProducts, setAllProducts] = useState([])
  const [isNew, setIsNew] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [customCategory, setCustomCategory] = useState('')
  const [showCustomCat, setShowCustomCat] = useState(false)
  const [customEvent, setCustomEvent] = useState('')
  const [showCustomEvent, setShowCustomEvent] = useState(false)
  const [availableCategories, setAvailableCategories] = useState([])
  const [availableEvents, setAvailableEvents] = useState([])

  useEffect(() => {
    if (!productId) return
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`/api/product/${productId}`)
        const p = res.data
        setProduct({
          name: p.name || '',
          slugName: p.baseSlug || '',
          brand: p.brand || '',
          type: p.type || 'men',
          price: p.price || 0,
          originalPrice: p.originalPrice || 0,
          colorName: p.colorName || '',
          color: p.color || '',
          displayImage: p.displayImage || '',
          description: p.description || '',
          images: p.images || [],
        })
        const cats = Array.isArray(p.category) ? p.category : p.category ? [p.category] : []
        const eventItems = Array.isArray(p.events) ? p.events : p.events ? [p.events] : []
        setCategories(cats)
        setEvents(eventItems)
        setIsNew(!!p.new)
        setStyleWith(p.styleWith || [])
        setSimilarProducts(p.similarProducts || [])
        setAlsoBought(p.alsoBought || [])
        setSizes((p.sizes || []).map((s) => createSize(s.label, s.inStock)))
        const raw = p.properties
        if (raw) {
          const entries = raw instanceof Map ? Array.from(raw.entries()) : Object.entries(raw)
          setProperties(entries.map(([k, v]) => createProp(k, v)))
        }
      } catch (err) {
        toast.error('خطا در بارگذاری محصول')
        console.error(err)
      }
    }
    fetchProduct()
  }, [productId])

  useEffect(() => {
    const fetchAllProducts = async () => {
      try {
        const res = await axios.get('/api/products')
        setAllProducts(Array.isArray(res.data) ? res.data : [])
      } catch (err) {
        console.error('Failed to load products:', err)
      }
    }
    fetchAllProducts()
  }, [])

  useEffect(() => {
    if (!product.type) {
      setAvailableCategories([])
      setAvailableEvents([])
      return
    }

    const fetchNavigationOptions = async () => {
      try {
        const res = await axios.get('/api/navigation', {
          params: { type: product.type },
        })

        setAvailableCategories(Array.isArray(res.data?.categories) ? res.data.categories : [])
        setAvailableEvents(Array.isArray(res.data?.events) ? res.data.events : [])
      } catch (err) {
        console.error('Failed to load navigation options:', err)
        setAvailableCategories([])
        setAvailableEvents([])
      }
    }

    fetchNavigationOptions()
  }, [product.type])

  const productsForCurrentType = allProducts.filter((item) => item?.type === product.type)

  const categoriesFromProducts = [
    ...new Set(
      productsForCurrentType.flatMap((item) =>
        Array.isArray(item.category) ? item.category : [item.category],
      ),
    ),
  ]
    .map((item) => item?.trim())
    .filter(Boolean)

  const eventsFromProducts = [
    ...new Set(
      productsForCurrentType.flatMap((item) =>
        Array.isArray(item.events) ? item.events : [item.events],
      ),
    ),
  ]
    .map((item) => item?.trim())
    .filter(Boolean)

  const categoryOptions = [
    ...new Set([...availableCategories, ...categoriesFromProducts, ...categories]),
  ]
    .map((item) => item?.trim())
    .filter(Boolean)
    .sort((firstItem, secondItem) => firstItem.localeCompare(secondItem, 'fa'))

  const eventOptions = [...new Set([...availableEvents, ...eventsFromProducts, ...events])]
    .map((item) => item?.trim())
    .filter(Boolean)
    .sort((firstItem, secondItem) => firstItem.localeCompare(secondItem, 'fa'))

  const handleChange = (e) => {
    const { name, value } = e.target
    setProduct((prev) => ({ ...prev, [name]: value }))
  }

  const addSize = () => setSizes((prev) => [...prev, createSize()])
  const removeSize = (id) => setSizes((prev) => prev.filter((s) => s.id !== id))
  const updateSize = (id, field, value) =>
    setSizes((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)))

  const addProp = () => setProperties((prev) => [...prev, createProp()])
  const removeProp = (id) => setProperties((prev) => prev.filter((p) => p.id !== id))
  const updateProp = (id, field, value) =>
    setProperties((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)))

  const handleImagesUpload = async (e) => {
    const files = Array.from(e.target.files)
    for (const file of files) {
      const form = new FormData()
      form.append('file', file)
      try {
        const res = await axios.post('/api/upload', form)
        setProduct((prev) => ({ ...prev, images: [...prev.images, res.data.filePath] }))
      } catch {
        toast.error('خطا در آپلود تصویر')
      }
    }
  }

  const handleDisplayUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const form = new FormData()
    form.append('file', file)
    try {
      const res = await axios.post('/api/upload', form)
      setProduct((prev) => ({ ...prev, displayImage: res.data.filePath }))
    } catch {
      toast.error('خطا در آپلود تصویر نمایشی')
    }
  }

  const removeImage = (url) =>
    setProduct((prev) => ({ ...prev, images: prev.images.filter((i) => i !== url) }))

  const handleSubmit = async (e) => {
    e.preventDefault()

    const normalizedSizes = sizes
      .map((s) => ({ label: s.label.trim(), inStock: s.inStock }))
      .filter((s) => s.label)

    const propertiesObj = {}
    properties.forEach(({ key, value }) => {
      if (key.trim()) propertiesObj[key.trim()] = value
    })

    const payload = {
      name: product.name,
      baseSlug: product.slugName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, ''),
      brand: product.brand,
      category: categories,
      events,
      type: product.type,
      price: Number(product.price),
      originalPrice: Number(product.originalPrice),
      colorName: product.colorName,
      color: product.color || product.colorName,
      displayImage: product.displayImage,
      description: product.description,
      images: product.images,
      sizes: normalizedSizes,
      properties: propertiesObj,
      new: isNew,
      styleWith: styleWith.map((p) => p._id),
      similarProducts: similarProducts.map((p) => p._id),
      alsoBought: alsoBought.map((p) => p._id),
    }

    try {
      setIsSubmitting(true)
      const res = await axios.put(`/api/product/${productId}`, payload)
      if (res.status === 200) {
        toast.success('محصول بروزرسانی شد!')
        router.push('/products')
      }
    } catch {
      toast.error('خطا در بروزرسانی محصول')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('آیا از حذف دائمی این محصول مطمئن هستید؟')) return
    try {
      await axios.delete(`/api/product/${productId}`)
      toast.success('محصول حذف شد')
      router.push('/products')
    } catch {
      toast.error('خطا در حذف محصول')
    }
  }

  return (
    <div className="min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8 font-nian">
      <Toaster position="top-right" />
      <div className="max-w-4xl mx-auto bg-white  overflow-hidden">
        <div className="bg-black py-6 px-4">
          <h1 className="text-right text-white text-3xl font-extrabold">ویرایش محصول</h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="px-8 py-10 space-y-8"
        >
          {/* Name + Slug */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">نام محصول</label>
              <Input
                type="text"
                name="name"
                value={product.name}
                onChange={handleChange}
                placeholder="مثلاً هودی کلاسیک"
                required
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">
                اسلاگ پایه <span className="text-base text-gray-400">(اتصال تنوع رنگ‌ها)</span>
              </label>
              <Input
                type="text"
                name="slugName"
                value={product.slugName}
                onChange={handleChange}
                placeholder="مثلاً classic_hoodie"
                required
              />
            </div>
          </div>

          {/* Brand + Category + Events */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">برند</label>
              <Input
                type="text"
                name="brand"
                value={product.brand}
                onChange={handleChange}
                placeholder="مثلاً نایک"
                required
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">دسته‌بندی‌ها</label>
              {categories.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {categories.map((cat, idx) => (
                    <span
                      key={idx}
                      className="bg-blue-100 text-blue-800 text-base px-3 py-1 rounded-full flex items-center gap-1"
                    >
                      {cat}
                      <button
                        type="button"
                        onClick={() => setCategories((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <select
                  value=""
                  onChange={(e) => {
                    const val = e.target.value
                    if (val === '__custom__') {
                      setShowCustomCat(true)
                    } else if (val && !categories.includes(val)) {
                      setCategories((prev) => [...prev, val])
                    }
                    e.target.value = ''
                  }}
                  className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md text-base focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">افزودن دسته‌بندی</option>
                  {categoryOptions
                    .filter((item) => !categories.includes(item))
                    .map((item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>
                    ))}
                  <option value="__custom__">سایر (سفارشی)</option>
                </select>
              </div>
              {showCustomCat && (
                <div className="flex gap-2 mt-2">
                  <Input
                    type="text"
                    placeholder="نام دسته‌بندی سفارشی"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      if (customCategory.trim() && !categories.includes(customCategory.trim())) {
                        setCategories((prev) => [...prev, customCategory.trim()])
                      }
                      setCustomCategory('')
                      setShowCustomCat(false)
                    }}
                  >
                    افزودن
                  </Button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">ایونت‌ها</label>
              {events.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {events.map((eventItem, idx) => (
                    <span
                      key={idx}
                      className="bg-amber-100 text-amber-800 text-base px-3 py-1 rounded-full flex items-center gap-1"
                    >
                      {eventItem}
                      <button
                        type="button"
                        onClick={() => setEvents((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <select
                  value=""
                  onChange={(e) => {
                    const val = e.target.value
                    if (val === '__custom__') {
                      setShowCustomEvent(true)
                    } else if (val && !events.includes(val)) {
                      setEvents((prev) => [...prev, val])
                    }
                    e.target.value = ''
                  }}
                  className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md text-base focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">افزودن ایونت</option>
                  {eventOptions
                    .filter((item) => !events.includes(item))
                    .map((item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>
                    ))}
                  <option value="__custom__">سایر (سفارشی)</option>
                </select>
              </div>
              {showCustomEvent && (
                <div className="flex gap-2 mt-2">
                  <Input
                    type="text"
                    placeholder="نام ایونت سفارشی"
                    value={customEvent}
                    onChange={(e) => setCustomEvent(e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      if (customEvent.trim() && !events.includes(customEvent.trim())) {
                        setEvents((prev) => [...prev, customEvent.trim()])
                      }
                      setCustomEvent('')
                      setShowCustomEvent(false)
                    }}
                  >
                    افزودن
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Type + Prices */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">نوع</label>
              <select
                name="type"
                value={product.type}
                onChange={handleChange}
                className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md text-base focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="men">مردانه</option>
                <option value="women">زنانه</option>
                <option value="kid">بچه‌گانه</option>
              </select>
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">قیمت اصلی</label>
              <Input
                type="number"
                name="originalPrice"
                value={product.originalPrice}
                onChange={handleChange}
                placeholder="0"
                min="0"
                required
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">قیمت فروش</label>
              <Input
                type="number"
                name="price"
                value={product.price}
                onChange={handleChange}
                placeholder="0"
                min="0"
                required
              />
            </div>
          </div>

          {/* Color */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">نام رنگ</label>
              <Input
                type="text"
                name="colorName"
                value={product.colorName}
                onChange={handleChange}
                placeholder="مثلاً مشکی شب"
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">
                کد رنگ <span className="text-base text-gray-400">(اختیاری)</span>
              </label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  name="color"
                  value={product.color || '#000000'}
                  onChange={handleChange}
                  className="h-10 w-14 cursor-pointer rounded border border-gray-300"
                />
                <Input
                  type="text"
                  name="color"
                  value={product.color}
                  onChange={handleChange}
                  placeholder="#000000"
                  dir="ltr"
                />
              </div>
            </div>
          </div>

          {/* Display Image */}
          <div>
            <label className="block text-base font-medium text-gray-700 mb-1">تصویر نمایشی</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleDisplayUpload}
              className="text-base"
            />
            {product.displayImage && (
              <div className="mt-3 relative w-32 h-32">
                <Image
                  src={product.displayImage}
                  alt="Display"
                  fill
                  className="object-cover rounded-md"
                />
                <button
                  type="button"
                  onClick={() => setProduct((prev) => ({ ...prev, displayImage: '' }))}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Gallery Images */}
          <div>
            <label className="block text-base font-medium text-gray-700 mb-1">تصاویر گالری</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImagesUpload}
              className="text-base"
            />
            <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {product.images.map((url, i) => (
                <div
                  key={i}
                  className="relative group"
                >
                  <Image
                    src={url}
                    alt={`img-${i}`}
                    width={120}
                    height={120}
                    className="h-24 w-full object-cover rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(url)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Sizes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-base font-medium text-gray-700">سایزها</label>
              <button
                type="button"
                onClick={addSize}
                className="flex items-center gap-1 text-blue-600 text-base hover:underline"
              >
                <CirclePlus size={16} /> افزودن سایز
              </button>
            </div>
            <div className="space-y-2">
              {sizes.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center gap-3"
                >
                  <Input
                    type="text"
                    placeholder="برچسب (مثلاً M, XL, 32)"
                    value={s.label}
                    onChange={(e) => updateSize(s.id, 'label', e.target.value)}
                    className="flex-1"
                  />
                  <label className="flex items-center gap-1 text-base text-gray-600 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={s.inStock}
                      onChange={(e) => updateSize(s.id, 'inStock', e.target.checked)}
                    />
                    موجود
                  </label>
                  <button
                    type="button"
                    onClick={() => removeSize(s.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <MinusCircle size={18} />
                  </button>
                </div>
              ))}
              {sizes.length === 0 && (
                <p className="text-base text-gray-400">هنوز سایزی اضافه نشده.</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-base font-medium text-gray-700 mb-1">توضیحات</label>
            <Textarea
              name="description"
              value={product.description}
              onChange={handleChange}
              rows={4}
              placeholder="توضیحات کامل محصول"
            />
          </div>

          {/* Custom Properties */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-base font-medium text-gray-700">
                ویژگی‌های سفارشی{' '}
                <span className="text-base text-gray-400">(مثلاً وزن، جنس، سایز‌بندی)</span>
              </label>
              <button
                type="button"
                onClick={addProp}
                className="flex items-center gap-1 text-blue-600 text-base hover:underline"
              >
                <CirclePlus size={16} /> افزودن ویژگی
              </button>
            </div>
            <div className="space-y-2">
              {properties.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3"
                >
                  <Input
                    type="text"
                    placeholder="کلید (مثلاً وزن)"
                    value={p.key}
                    onChange={(e) => updateProp(p.id, 'key', e.target.value)}
                    className="w-1/3"
                  />
                  <Input
                    type="text"
                    placeholder="مقدار (مثلاً ۲۵۰ گرم)"
                    value={p.value}
                    onChange={(e) => updateProp(p.id, 'value', e.target.value)}
                    className="flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => removeProp(p.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <MinusCircle size={18} />
                  </button>
                </div>
              ))}
              {properties.length === 0 && (
                <p className="text-base text-gray-400">هنوز ویژگی سفارشی اضافه نشده.</p>
              )}
            </div>
          </div>

          {/* New Product Toggle */}
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-base font-medium text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isNew}
                onChange={(e) => setIsNew(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              محصول جدید
              <span className="text-base text-gray-400">(نمایش در بخش جدیدترین‌ها)</span>
            </label>
          </div>

          {/* Slider Sections */}
          <SliderProductPicker
            label="ست کنید با"
            selected={styleWith}
            setSelected={setStyleWith}
            allProducts={allProducts}
            currentProductId={productId}
          />
          <SliderProductPicker
            label="محصولات مشابه"
            selected={similarProducts}
            setSelected={setSimilarProducts}
            allProducts={allProducts}
            currentProductId={productId}
          />
          <SliderProductPicker
            label="دیگران نیز خریده‌اند"
            selected={alsoBought}
            setSelected={setAlsoBought}
            allProducts={allProducts}
            currentProductId={productId}
          />

          {/* Actions */}
          <div className="flex justify-between pt-4 border-t border-gray-100">
            <Button
              type="submit"
              disabled={isSubmitting}
              variant="myButton"
            >
              {isSubmitting ? 'در حال ذخیره...' : 'بروزرسانی محصول'}
            </Button>
            <Button
              type="button"
              onClick={handleDelete}
              variant="destructive"
            >
              حذف محصول
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditProduct
