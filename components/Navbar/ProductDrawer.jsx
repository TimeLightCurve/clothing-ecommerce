import useNavigationStore from '@/store/navigationStore'
import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { useEffect, useMemo } from 'react'

function isPersianText(value) {
  return /[\u0600-\u06FF\u0750-\u077F]/.test(value)
}

const ProductDrawer = ({
  productOpen,
  category,
  setCategory,
  section,
  keepProductDrawerOpen,
  scheduleCloseProductDrawer,
}) => {
  const navigationByType = useNavigationStore((state) => state.navigationByType)
  const loadingByType = useNavigationStore((state) => state.loadingByType)
  const fetchNavigation = useNavigationStore((state) => state.fetchNavigation)

  useEffect(() => {
    if (!productOpen || !section) {
      return
    }

    fetchNavigation(section)
  }, [fetchNavigation, productOpen, section])

  useEffect(() => {
    setCategory('')
  }, [section, setCategory])

  const navigation = navigationByType[section] || { brands: [], categories: [] }
  const loading = Boolean(loadingByType[section])

  const brandOptions = useMemo(() => {
    return (navigation.brands || [])
      .map((brand) => [brand.toLowerCase(), brand])
      .map(([key, label]) => ({ key, label }))
      .sort((firstBrand, secondBrand) => firstBrand.label.localeCompare(secondBrand.label))
  }, [navigation.brands])

  const categoryOptions = useMemo(() => {
    return (navigation.categories || [])
      .map((categoryName) => [categoryName.toLowerCase(), categoryName])
      .map(([key, label]) => ({ key, label }))
      .sort((firstCategory, secondCategory) =>
        firstCategory.label.localeCompare(secondCategory.label),
      )
  }, [navigation.categories])

  const createItemSlug = (value) => value.toLowerCase().replace(/\s+/g, '')

  return (
    <AnimatePresence>
      {productOpen && (
        <motion.div
          className="h-[50vh] w-[100%] bg-white absolute mt-[56px] font-nian z-10 overflow-hidden"
          onMouseLeave={scheduleCloseProductDrawer}
          onMouseEnter={keepProductDrawerOpen}
          initial={{ height: 0 }}
          animate={{ height: '50vh' }}
          exit={{ height: 0 }}
          transition={{ duration: 0.3, type: 'spring', stiffness: 120, damping: 30, mass: 1 }}
        >
          <motion.div
            className="flex justify-start w-full h-full "
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.2,
              ease: 'easeInOut',
              exit: { duration: 0.1, delay: 0 },
            }}
          >
            <div className="w-1/3 h-full flex p-4 pr-24 gap-12">
              <div className="flex h-fit">
                <div className="h-fit w-full flex justify-start">
                  <p className="text-lg pt-10 text-black/50 font-bold text-nowrap">برند ها</p>
                </div>
              </div>
              <div className="flex justify-end items-start min-w-64 pt-10 ">
                <ul className="flex flex-col w-full gap-3  ">
                  {brandOptions.map((brandOption) => {
                    const titleAlignmentClass = isPersianText(brandOption.label)
                      ? 'text-start font-nian text-xl'
                      : 'text-end font-poppins font-light text-2xl'
                    return (
                      <li
                        key={brandOption.key}
                        onMouseEnter={() => setCategory(brandOption.key)}
                        className={` text-nowrap cursor-pointer ${titleAlignmentClass} ${
                          category === brandOption.key ? ' text-black/70  ' : null
                        }`}
                      >
                        <Link
                          href={`/products/brand/${createItemSlug(brandOption.label)}?type=${section}`}
                          className="pl-2 text-xl"
                        >
                          {brandOption.label}
                        </Link>
                      </li>
                    )
                  })}
                  {!loading && brandOptions.length === 0 && (
                    <li className="text-lg text-slate-500">موردی برای این بخش وجود ندارد.</li>
                  )}
                  {loading && <li className="text-lg text-slate-500">در حال بارگذاری...</li>}
                </ul>
              </div>
            </div>

            <div className="w-1/3 h-full flex p-4 pr-24 gap-12">
              <div className="flex h-fit">
                <div className="h-fit w-full flex justify-start">
                  <p className="text-lg pt-10 text-black/50 font-bold text-nowrap">دسته بندی</p>
                </div>
              </div>
              <div className="flex justify-end items-start min-w-64 pt-10">
                <ul className="flex flex-col w-full gap-3">
                  {categoryOptions.map((categoryOption) => {
                    const titleAlignmentClass = isPersianText(categoryOption.label)
                      ? 'text-start font-nian text-xl'
                      : 'text-end font-semibold text-2xl'
                    return (
                      <li
                        key={categoryOption.key}
                        onMouseEnter={() => setCategory(categoryOption.key)}
                        className={` text-nowrap cursor-pointer ${titleAlignmentClass} ${
                          category === categoryOption.key ? ' text-black/70  ' : null
                        }`}
                      >
                        <Link
                          href={`/products/category/${createItemSlug(categoryOption.label)}?type=${section}`}
                          className="pl-2 text-xl"
                        >
                          {categoryOption.label}
                        </Link>
                      </li>
                    )
                  })}
                  {!loading && categoryOptions.length === 0 && (
                    <li className="text-lg text-slate-500">موردی برای این بخش وجود ندارد.</li>
                  )}
                  {loading && <li className="text-lg text-slate-500">در حال بارگذاری...</li>}
                </ul>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default ProductDrawer
