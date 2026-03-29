'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import axios from 'axios'
import { CirclePlus, CircleX, ImagePlus, MinusCircle, X } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

const createSizeOption = (label = '') => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  label,
  inStock: true,
})

const createColorOption = (name = '') => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  name,
  displayImage: '',
  images: [],
})

const inputClassName =
  'w-full rounded-none border-black text-right text-base placeholder:text-stone-400 focus-visible:ring-0 focus-visible:ring-offset-0'

const selectClassName =
  'mt-1 block w-full rounded-none border border-black bg-white px-3 py-3 text-right text-base focus:outline-none'

const Create = () => {
  const { data: session } = useSession()
  const router = useRouter()
  const id = session?.user?._id

  const [products, setProducts] = useState([])
  const [isLoadingCategories, setIsLoadingCategories] = useState(true)
  const [categories, setCategories] = useState([])
  const [customCategoryInput, setCustomCategoryInput] = useState('')
  const [showCustomCat, setShowCustomCat] = useState(false)
  const [isNew, setIsNew] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [product, setProduct] = useState({
    user: id,
    name: 'Seiko Mod',
    description:
      'یک ساعت Seiko Mod نسخه شخصی سازی شده ای از ساعت های سیکو است که با تغییرات ظاهری و فنی، به یک مدل منحصربه فرد تبدیل می شود. این تغییرات می توانند شامل صفحه، قاب، بزل، عقربه ها و حتی شیشه باشند تا محصول نهایی کاملا با سلیقه مشتری هماهنگ شود.',
    price: 12500,
    originalPrice: 15000,
    slugName: '',
    brand: 'Seiko',
    type: 'men',
  })
  const [sizes, setSizes] = useState([
    createSizeOption('S'),
    createSizeOption('M'),
    createSizeOption('L'),
  ])
  const [colors, setColors] = useState([createColorOption('مشکی')])

  const categoryOptions = useMemo(() => {
    const categoryMap = new Map()

    products.forEach((existingProduct) => {
      const cats = Array.isArray(existingProduct.category)
        ? existingProduct.category
        : [existingProduct.category]
      cats.forEach((rawCategory) => {
        const trimmed = rawCategory?.trim()
        if (!trimmed) return
        const normalizedKey = trimmed.toLowerCase()
        if (!categoryMap.has(normalizedKey)) {
          categoryMap.set(normalizedKey, trimmed)
        }
      })
    })

    return Array.from(categoryMap.entries())
      .map(([key, label]) => ({ key, label }))
      .sort((firstCategory, secondCategory) =>
        firstCategory.label.localeCompare(secondCategory.label),
      )
  }, [products])

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get('/api/products')
        setProducts(Array.isArray(response.data) ? response.data : [])
      } catch (error) {
        console.error('Failed to load categories:', error)
      } finally {
        setIsLoadingCategories(false)
      }
    }

    fetchProducts()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setProduct((prevState) => ({
      ...prevState,
      [name]: value,
    }))
  }

  const handleSizeChange = (sizeId, field, value) => {
    setSizes((prevSizes) =>
      prevSizes.map((size) => (size.id === sizeId ? { ...size, [field]: value } : size)),
    )
  }

  const addSizeField = () => {
    setSizes((prevSizes) => [...prevSizes, createSizeOption('')])
  }

  const removeSizeField = (sizeId) => {
    setSizes((prevSizes) => prevSizes.filter((size) => size.id !== sizeId))
  }

  const handleColorChange = (colorId, value) => {
    setColors((prevColors) =>
      prevColors.map((color) => (color.id === colorId ? { ...color, name: value } : color)),
    )
  }

  const addColorField = () => {
    setColors((prevColors) => [...prevColors, createColorOption('')])
  }

  const removeColorField = (colorId) => {
    setColors((prevColors) => prevColors.filter((color) => color.id !== colorId))
  }

  const handleCategorySelect = (event) => {
    const { value } = event.target

    if (value === 'AddNew') {
      setShowCustomCat(true)
      return
    }

    if (value && !categories.includes(value)) {
      setCategories((prev) => [...prev, value])
    }
  }

  const handleDisplayImageUpload = async (colorId, event) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const formData = new FormData()
      formData.append('file', file)
      const response = await axios.post('/api/upload', formData)

      setColors((prevColors) =>
        prevColors.map((color) =>
          color.id === colorId ? { ...color, displayImage: response.data.filePath } : color,
        ),
      )
    } catch (error) {
      console.error('File upload error:', error)
    } finally {
      event.target.value = ''
    }
  }

  const handleColorUpload = async (colorId, event) => {
    const files = Array.from(event.target.files || [])

    if (!files.length) {
      return
    }

    try {
      const uploadedPaths = []

      for (const file of files) {
        const formData = new FormData()
        formData.append('file', file)

        const response = await axios.post('/api/upload', formData)
        uploadedPaths.push(response.data.filePath)
      }

      setColors((prevColors) =>
        prevColors.map((color) =>
          color.id === colorId ? { ...color, images: [...color.images, ...uploadedPaths] } : color,
        ),
      )
    } catch (error) {
      console.error('File upload error:', error)
    } finally {
      event.target.value = ''
    }
  }

  const handleRemoveColorImage = (colorId, imageToRemove) => {
    setColors((prevColors) =>
      prevColors.map((color) =>
        color.id === colorId
          ? { ...color, images: color.images.filter((image) => image !== imageToRemove) }
          : color,
      ),
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!id || isSubmitting) {
      return
    }

    const normalizedSizes = sizes
      .map((size) => ({ label: size.label.trim(), inStock: size.inStock }))
      .filter((size) => size.label)

    const normalizedColors = colors
      .map((color) => ({
        name: color.name.trim(),
        displayImage: color.displayImage || '',
        images: color.images.filter(Boolean),
      }))
      .filter((color) => color.name && color.displayImage)

    if (!normalizedSizes.length || !normalizedColors.length) {
      console.error('At least one size and one color with a display image are required')
      return
    }

    try {
      setIsSubmitting(true)

      const productData = {
        ...product,
        category: categories,
        new: isNew,
        user: id,
        sizes: normalizedSizes,
        colors: normalizedColors,
      }

      const productRes = await axios.post('/api/products', productData)

      if (productRes.status === 200 || productRes.status === 201) {
        router.push('/')
      }
    } catch (error) {
      console.log(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="min-h-screen bg-white px-4 py-8 text-right font-nian md:px-8"
      dir="rtl"
    >
      <div className="mx-auto max-w-6xl">
        <div className="border border-black bg-white">
          <div className="border-b border-black px-6 py-8 md:px-10">
            <p className="ios-persian-title mb-3 text-sm font-black text-stone-500">پنل مدیریت</p>
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="space-y-3">
                <h1 className="text-4xl font-black text-black md:text-6xl">ایجاد محصول</h1>
                <p className="max-w-2xl text-base leading-8 text-stone-700 md:text-lg">
                  اطلاعات محصول، دسته بندی، سایزها، رنگ ها و تصاویر را وارد کنید تا محصول با همان
                  زبان بصری فروشگاه ثبت و نمایش داده شود.
                </p>
              </div>
              <div className="border border-black px-4 py-3 text-base leading-7 text-white bg-black md:min-w-72">
                <p className="font-black text-white">راهنما</p>
                <p>برای هر رنگ، یک تصویر اصلی و در صورت نیاز چند تصویر گالری ثبت کنید.</p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-10 px-6 py-8 md:px-10 md:py-10"
          >
            <div className="grid grid-cols-1 gap-6 border-b border-stone-200 pb-8 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-black text-black">نام محصول</label>
                <Input
                  type="text"
                  name="name"
                  id="name"
                  value={product.name}
                  onChange={handleChange}
                  placeholder="نام محصول را وارد کنید"
                  className={inputClassName}
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-black text-black">
                  اسلاگ انگلیسی محصول
                </label>
                <Input
                  type="text"
                  name="slugName"
                  id="slugName"
                  value={product.slugName}
                  onChange={handleChange}
                  placeholder="example_regular_fit_855"
                  className={`${inputClassName} text-left font-poppins`}
                  dir="ltr"
                  required
                />
                <p className="mt-2 text-xs text-stone-500">
                  برای ارتباط بین رنگ های مختلف یک محصول استفاده می شود.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 border-b border-stone-200 pb-8 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-black text-black">دسته بندی</label>
                {categories.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {categories.map((cat, idx) => (
                      <span
                        key={idx}
                        className="flex items-center gap-2 border border-black px-3 py-1 text-sm text-black"
                      >
                        {cat}
                        <button
                          type="button"
                          onClick={() => setCategories((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-stone-500 transition hover:text-black"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <select
                  value=""
                  onChange={handleCategorySelect}
                  className={selectClassName}
                >
                  <option value="">یک دسته بندی انتخاب کنید</option>
                  <option value="AddNew">افزودن دسته بندی جدید</option>
                  {categoryOptions
                    .filter((opt) => !categories.includes(opt.label))
                    .map((categoryOption) => (
                      <option
                        key={categoryOption.key}
                        value={categoryOption.label}
                      >
                        {categoryOption.label}
                      </option>
                    ))}
                </select>
                {showCustomCat && (
                  <div className="mt-3 flex items-center gap-2">
                    <Input
                      type="text"
                      value={customCategoryInput}
                      onChange={(event) => setCustomCategoryInput(event.target.value)}
                      placeholder="نام دسته بندی جدید"
                      className={inputClassName}
                    />
                    <button
                      type="button"
                      className="whitespace-nowrap border border-black px-4 py-3 text-sm font-black transition hover:bg-black hover:text-white"
                      onClick={() => {
                        if (
                          customCategoryInput.trim() &&
                          !categories.includes(customCategoryInput.trim())
                        ) {
                          setCategories((prev) => [...prev, customCategoryInput.trim()])
                        }
                        setCustomCategoryInput('')
                        setShowCustomCat(false)
                      }}
                    >
                      افزودن
                    </button>
                    <button
                      type="button"
                      className="border border-stone-300 p-3 text-stone-500 transition hover:border-black hover:text-black"
                      onClick={() => {
                        setShowCustomCat(false)
                        setCustomCategoryInput('')
                      }}
                    >
                      <CircleX className="h-4 w-4" />
                    </button>
                  </div>
                )}
                {isLoadingCategories && (
                  <p className="mt-2 text-sm text-stone-500">در حال بارگذاری دسته بندی ها...</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-black text-black">برند</label>
                  <Input
                    type="text"
                    name="brand"
                    id="brand"
                    value={product.brand}
                    onChange={handleChange}
                    placeholder="نام برند را وارد کنید"
                    className={inputClassName}
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-black text-black">گروه</label>
                  <select
                    name="type"
                    id="type"
                    value={product.type}
                    onChange={handleChange}
                    className={selectClassName}
                    required
                  >
                    <option value="">یک گروه انتخاب کنید</option>
                    <option value="men">مردانه</option>
                    <option value="women">زنانه</option>
                    <option value="kid">کودک</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="border-b border-stone-200 pb-8">
              <label className="flex cursor-pointer items-center gap-3 text-sm font-black text-black">
                <input
                  type="checkbox"
                  checked={isNew}
                  onChange={(event) => setIsNew(event.target.checked)}
                  className="h-4 w-4 rounded-none border-black text-black focus:ring-0"
                />
                محصول جدید
                <span className="text-xs font-normal text-stone-500">
                  نمایش در بخش جدیدترین محصولات
                </span>
              </label>
            </div>

            <div className="border border-black bg-white p-5 md:p-6">
              <div className="mb-5 flex flex-col gap-4 border-b border-stone-200 pb-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-black text-black">سایزها</h2>
                  <p className="mt-2 text-sm leading-7 text-stone-600">
                    سایزهای موجود محصول را ثبت کنید و وضعیت موجودی هر کدام را مشخص کنید.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="gap-2 rounded-none border-black text-white bg-black hover:bg-white hover:text-black"
                  onClick={addSizeField}
                >
                  <CirclePlus className="h-4 w-4" />
                  افزودن سایز
                </Button>
              </div>

              <div className="space-y-3">
                {sizes.map((sizeOption) => (
                  <div
                    key={sizeOption.id}
                    className="grid grid-cols-1 gap-3 border border-stone-200 bg-white p-4 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-center"
                  >
                    <Input
                      type="text"
                      value={sizeOption.label}
                      onChange={(event) =>
                        handleSizeChange(sizeOption.id, 'label', event.target.value)
                      }
                      placeholder="مثلا S، M، L یا XL"
                      className={inputClassName}
                    />

                    <label className="flex items-center gap-2 text-sm text-stone-700">
                      <input
                        type="checkbox"
                        checked={sizeOption.inStock}
                        onChange={(event) =>
                          handleSizeChange(sizeOption.id, 'inStock', event.target.checked)
                        }
                        className="h-4 w-4 rounded-none border-black text-black focus:ring-0 "
                      />
                      موجود است
                    </label>

                    <Button
                      type="button"
                      variant="ghost"
                      className="justify-self-start rounded-none text-red-500 hover:text-red-600"
                      onClick={() => removeSizeField(sizeOption.id)}
                      disabled={sizes.length === 1}
                    >
                      <MinusCircle className="ml-2 h-4 w-4" />
                      حذف
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-black bg-white p-5 md:p-6">
              <div className="mb-5 flex flex-col gap-4 border-b border-stone-200 pb-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-black text-black">رنگ ها و تصاویر</h2>
                  <p className="mt-2 text-sm leading-7 text-stone-600">
                    برای هر رنگ، تصویر اصلی و تصاویر گالری جداگانه تعریف کنید.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="gap-2 rounded-none border-black text-white bg-black hover:bg-white hover:text-black"
                  onClick={addColorField}
                >
                  <CirclePlus className="h-4 w-4" />
                  افزودن رنگ
                </Button>
              </div>

              <div className="space-y-5">
                {colors.map((colorOption) => (
                  <div
                    key={colorOption.id}
                    className="border border-stone-200 bg-white p-5"
                  >
                    <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <Input
                        type="text"
                        value={colorOption.name}
                        onChange={(event) => handleColorChange(colorOption.id, event.target.value)}
                        placeholder="مثلا مشکی، سرمه ای یا آبی روشن"
                        className={`${inputClassName} md:max-w-xs`}
                      />

                      <Button
                        type="button"
                        variant="ghost"
                        className="rounded-none text-red-500 hover:text-red-600"
                        onClick={() => removeColorField(colorOption.id)}
                        disabled={colors.length === 1}
                      >
                        <MinusCircle className="ml-2 h-4 w-4" />
                        حذف رنگ
                      </Button>
                    </div>

                    <div className="mb-5 border border-black/15 bg-stone-50 p-4">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-black text-black">تصویر اصلی رنگ</h3>
                          <p className="text-xs leading-6 text-stone-500">
                            این تصویر در لیست محصولات و انتخاب رنگ نمایش داده می شود.
                          </p>
                        </div>
                        <label className="inline-flex cursor-pointer items-center gap-2 border border-black bg-black px-3 py-2 text-sm font-black text-white transition hover:bg-white hover:text-black">
                          <ImagePlus className="h-4 w-4" />
                          {colorOption.displayImage ? 'تغییر تصویر' : 'آپلود تصویر'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(event) => handleDisplayImageUpload(colorOption.id, event)}
                          />
                        </label>
                      </div>
                      {colorOption.displayImage ? (
                        <div className="group relative inline-block">
                          <Image
                            height={500}
                            width={500}
                            className="h-36 w-36 border border-black object-cover"
                            src={colorOption.displayImage}
                            alt={`${colorOption.name || 'Color'} display`}
                          />
                          <button
                            type="button"
                            className="absolute inset-0 flex h-36 w-36 items-center justify-center bg-black/55 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                            onClick={() =>
                              setColors((prevColors) =>
                                prevColors.map((color) =>
                                  color.id === colorOption.id
                                    ? { ...color, displayImage: '' }
                                    : color,
                                ),
                              )
                            }
                          >
                            <CircleX className="h-6 w-6 text-white" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex h-36 w-36 items-center justify-center border border-dashed border-black/25 text-xs text-stone-400">
                          بدون تصویر
                        </div>
                      )}
                    </div>

                    <div className="border border-stone-200 bg-stone-50 p-4">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-black text-black">تصاویر گالری</h3>
                          <p className="text-xs leading-6 text-stone-500">
                            تصاویر تکمیلی این رنگ برای صفحه محصول.
                          </p>
                        </div>
                        <label className="inline-flex cursor-pointer items-center gap-2 border border-black bg-black px-3 py-2 text-sm font-black text-white transition hover:bg-white hover:text-black">
                          <ImagePlus className="h-4 w-4" />
                          آپلود
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            className="hidden"
                            onChange={(event) => handleColorUpload(colorOption.id, event)}
                          />
                        </label>
                      </div>

                      {colorOption.images.length > 0 ? (
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                          {colorOption.images.map((imageUrl, index) => (
                            <div
                              key={`${colorOption.id}-${imageUrl}-${index}`}
                              className="group relative"
                            >
                              <Image
                                height={500}
                                width={500}
                                className="h-32 w-full border border-stone-200 object-cover"
                                src={imageUrl}
                                alt={`${colorOption.name || 'Color'} image ${index + 1}`}
                              />
                              <button
                                type="button"
                                className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                                onClick={() => handleRemoveColorImage(colorOption.id, imageUrl)}
                              >
                                <CircleX className="h-6 w-6 text-white" />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="border border-dashed border-black/20 px-4 py-8 text-center text-sm text-stone-400">
                          هنوز تصویری برای این رنگ ثبت نشده است.
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-b border-stone-200 pb-8">
              <label className="mb-2 block text-sm font-black text-black">توضیحات محصول</label>
              <Textarea
                name="description"
                id="description"
                value={product.description}
                onChange={handleChange}
                rows={6}
                className="mt-1 block h-72 w-full rounded-none border-black text-right shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
                placeholder="توضیحات کامل محصول را وارد کنید"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-6 border-b border-stone-200 pb-8 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-black text-black">قیمت اولیه</label>
                <Input
                  type="number"
                  name="originalPrice"
                  id="originalPrice"
                  value={product.originalPrice}
                  onChange={handleChange}
                  placeholder="قیمت اولیه را وارد کنید"
                  className={inputClassName}
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-black text-black">قیمت فروش</label>
                <Input
                  type="number"
                  name="price"
                  id="price"
                  value={product.price}
                  onChange={handleChange}
                  placeholder="قیمت فروش را وارد کنید"
                  className={inputClassName}
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <p className="text-sm leading-7 text-stone-500">
                بعد از ثبت، محصول از طریق ساختار فعلی فروشگاه در صفحات محصولات نمایش داده می شود.
              </p>
              <Button
                variant="myButton"
                type="submit"
                className="rounded-none border border-black bg-black text-white px-8 py-3 text-base"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'در حال ذخیره...' : 'ثبت محصول'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Create
