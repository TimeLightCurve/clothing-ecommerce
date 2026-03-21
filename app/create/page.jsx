'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import axios from 'axios'
import { CirclePlus, CircleX, ImagePlus, MinusCircle } from 'lucide-react'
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

const Create = () => {
  const { data: session } = useSession()
  const router = useRouter()
  const id = session?.user?._id

  const [products, setProducts] = useState([])
  const [isLoadingCategories, setIsLoadingCategories] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [categories, setCategories] = useState([])
  const [customCategoryInput, setCustomCategoryInput] = useState('')
  const [showCustomCat, setShowCustomCat] = useState(false)
  const [isNew, setIsNew] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [product, setProduct] = useState({
    user: id,
    name: 'Seiko Mod',
    description:
      "A Seiko mod stone is a customized timepiece that combines the reliable craftsmanship of Seiko with unique, personalized modifications. These modifications can range from simple changes, like swapping out the bezel or the dial, to more complex overhauls involving the movement and case design. Enthusiasts often modify Seiko stones to create unique aesthetics that reflect their personal style, drawing inspiration from high-end luxury models, vintage designs, or completely original concepts. The modular nature of Seiko stones, particularly the SKX and 5 series, makes them ideal canvases for such creative endeavors.The allure of Seiko mod stones lies in the blend of practicality and individuality. These customizations not only enhance the stone's appearance but can also improve its functionality and durability. For instance, modders might upgrade the crystal to sapphire for better scratch resistance or replace the stock hands with luminescent ones for improved visibility. The result is a timepiece that maintains Seiko's renowned reliability and precision while standing out as a one-of-a-kind accessory. Whether you're an experienced stone enthusiast or new to the hobby, a Seiko mod stone offers a unique opportunity to own a personalized piece of horological art.",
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
  const [colors, setColors] = useState([createColorOption('Black')])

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
    <div className="min-h-screen bg-gradient-to-b from-blue-100 to-white px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="bg-blue-600 py-6">
          <h1 className="text-center text-3xl font-extrabold text-white">Submit a Product</h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-8 px-8 py-10"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Product Name</label>
              <Input
                type="text"
                name="name"
                id="name"
                value={product.name}
                onChange={handleChange}
                placeholder="Enter product name"
                className="w-full"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Slug Name (English, used to link color variants)
              </label>
              <Input
                type="text"
                name="slugName"
                id="slugName"
                value={product.slugName}
                onChange={handleChange}
                placeholder="e.g. regular_fit_sweater_855"
                className="w-full"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Category</label>
              {categories.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {categories.map((cat, idx) => (
                    <span
                      key={idx}
                      className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full flex items-center gap-1"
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
              <select
                value=""
                onChange={handleCategorySelect}
                className="mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
              >
                <option value="">Add a category</option>
                <option value="AddNew">Add a new category</option>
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
                <div className="flex items-center gap-2 mt-2">
                  <Input
                    type="text"
                    value={customCategoryInput}
                    onChange={(e) => setCustomCategoryInput(e.target.value)}
                    placeholder="Enter category name"
                    className="w-full"
                  />
                  <button
                    type="button"
                    className="text-blue-600 text-sm whitespace-nowrap hover:underline"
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
                    Add
                  </button>
                  <CircleX
                    className="cursor-pointer text-gray-500"
                    onClick={() => {
                      setShowCustomCat(false)
                      setCustomCategoryInput('')
                    }}
                  />
                </div>
              )}
              {isLoadingCategories && (
                <p className="mt-2 text-sm text-gray-500">Loading categories...</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Brand</label>
              <Input
                type="text"
                name="brand"
                id="brand"
                value={product.brand}
                onChange={handleChange}
                placeholder="Enter brand"
                className="w-full"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Type</label>
              <select
                name="type"
                id="type"
                value={product.type}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
                required
              >
                <option value="">Select a type</option>
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="kid">Kid</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isNew}
                onChange={(e) => setIsNew(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              محصول جدید
              <span className="text-xs text-gray-400">(نمایش در بخش جدیدترین‌ها)</span>
            </label>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Sizes</h2>
                <p className="text-sm text-slate-500">
                  Add multiple clothing sizes and toggle stock status.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                onClick={addSizeField}
              >
                <CirclePlus className="h-4 w-4" />
                Add size
              </Button>
            </div>

            <div className="space-y-3">
              {sizes.map((sizeOption) => (
                <div
                  key={sizeOption.id}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-center"
                >
                  <Input
                    type="text"
                    value={sizeOption.label}
                    onChange={(event) =>
                      handleSizeChange(sizeOption.id, 'label', event.target.value)
                    }
                    placeholder="e.g. XS, S, M, L, XL"
                  />

                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={sizeOption.inStock}
                      onChange={(event) =>
                        handleSizeChange(sizeOption.id, 'inStock', event.target.checked)
                      }
                    />
                    In stock
                  </label>

                  <Button
                    type="button"
                    variant="ghost"
                    className="justify-self-start text-red-500 hover:text-red-600"
                    onClick={() => removeSizeField(sizeOption.id)}
                    disabled={sizes.length === 1}
                  >
                    <MinusCircle className="mr-2 h-4 w-4" />
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Colors and Images</h2>
                <p className="text-sm text-slate-500">Each color can have its own image gallery.</p>
              </div>
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                onClick={addColorField}
              >
                <CirclePlus className="h-4 w-4" />
                Add color
              </Button>
            </div>

            <div className="space-y-5">
              {colors.map((colorOption) => (
                <div
                  key={colorOption.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <Input
                      type="text"
                      value={colorOption.name}
                      onChange={(event) => handleColorChange(colorOption.id, event.target.value)}
                      placeholder="e.g. Black, Navy, Light blue"
                      className="md:max-w-xs"
                    />

                    <Button
                      type="button"
                      variant="ghost"
                      className="text-red-500 hover:text-red-600"
                      onClick={() => removeColorField(colorOption.id)}
                      disabled={colors.length === 1}
                    >
                      <MinusCircle className="mr-2 h-4 w-4" />
                      Remove color
                    </Button>
                  </div>

                  {/* Display Image Section */}
                  <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50/50 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-800">Display Image</h3>
                        <p className="text-xs text-slate-500">
                          Used as color thumbnail and product listing image.
                        </p>
                      </div>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-blue-300 bg-white px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-50">
                        <ImagePlus className="h-4 w-4" />
                        {colorOption.displayImage ? 'Change' : 'Upload'}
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
                          className="h-36 w-36 rounded-md object-cover ring-2 ring-blue-300"
                          src={colorOption.displayImage}
                          alt={`${colorOption.name || 'Color'} display`}
                        />
                        <button
                          type="button"
                          className="absolute inset-0 flex h-36 w-36 items-center justify-center rounded-md bg-black/50 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                          onClick={() =>
                            setColors((prev) =>
                              prev.map((c) =>
                                c.id === colorOption.id ? { ...c, displayImage: '' } : c,
                              ),
                            )
                          }
                        >
                          <CircleX className="h-6 w-6 text-white" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex h-36 w-36 items-center justify-center rounded-md border-2 border-dashed border-blue-200 text-xs text-slate-400">
                        No image
                      </div>
                    )}
                  </div>

                  {/* Other Images Section */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-800">Other Images</h3>
                        <p className="text-xs text-slate-500">
                          Additional gallery images for this color.
                        </p>
                      </div>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                        <ImagePlus className="h-4 w-4" />
                        Upload
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          className="hidden"
                          onChange={(event) => handleColorUpload(colorOption.id, event)}
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                      {colorOption.images.map((imageUrl, index) => (
                        <div
                          key={`${colorOption.id}-${imageUrl}-${index}`}
                          className="group relative"
                        >
                          <Image
                            height={500}
                            width={500}
                            className="h-32 w-full rounded-md object-cover"
                            src={imageUrl}
                            alt={`${colorOption.name || 'Color'} image ${index + 1}`}
                          />
                          <button
                            type="button"
                            className="absolute inset-0 flex items-center justify-center rounded-md bg-black/50 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                            onClick={() => handleRemoveColorImage(colorOption.id, imageUrl)}
                          >
                            <CircleX className="h-6 w-6 text-white" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Description of the Product
            </label>
            <Textarea
              name="description"
              id="description"
              value={product.description}
              onChange={handleChange}
              rows={4}
              className="mt-1 block h-80 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              placeholder="Detailed product description"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Original Price</label>
              <Input
                type="number"
                name="originalPrice"
                id="originalPrice"
                value={product.originalPrice}
                onChange={handleChange}
                placeholder="Enter original price"
                className="w-full"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Sale Price</label>
              <Input
                type="number"
                name="price"
                id="price"
                value={product.price}
                onChange={handleChange}
                placeholder="Enter sale price"
                className="w-full"
                required
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              variant="myButton"
              type="submit"
              className="px-8 py-3"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : 'Submit Product'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Create
