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

  const navigation = navigationByType[section] || { brands: [], categories: [], events: [] }
  const loading = Boolean(loadingByType[section])

  const buildOptions = (items) =>
    (items || [])
      .map((item) => [item.toLowerCase(), item])
      .map(([key, label]) => ({ key, label }))
      .sort((firstItem, secondItem) => firstItem.label.localeCompare(secondItem.label))

  const brandOptions = useMemo(() => buildOptions(navigation.brands), [navigation.brands])

  const categoryOptions = useMemo(
    () => buildOptions(navigation.categories),
    [navigation.categories],
  )

  const eventOptions = useMemo(() => buildOptions(navigation.events), [navigation.events])

  const createItemSlug = (value) => encodeURIComponent(value.trim().toLowerCase())

  const renderOptions = (items, emptyLabel, hrefPrefix) => (
    <ul className="flex flex-col w-full gap-3">
      {items.map((item) => {
        const titleAlignmentClass = isPersianText(item.label)
          ? 'text-start font-nian text-xl'
          : 'text-end font-poppins font-light text-2xl'

        return (
          <li
            key={item.key}
            onMouseEnter={() => setCategory(item.key)}
            className={`text-nowrap cursor-pointer ${titleAlignmentClass} ${
              category === item.key ? ' text-black/70  ' : ''
            }`}
          >
            <Link
              href={`${hrefPrefix}/${createItemSlug(item.label)}?type=${section}`}
              className="pl-2 text-xl"
            >
              {item.label}
            </Link>
          </li>
        )
      })}
      {!loading && items.length === 0 && <li className="text-lg text-slate-500">{emptyLabel}</li>}
      {loading && <li className="text-lg text-slate-500">در حال بارگذاری...</li>}
    </ul>
  )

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
                {renderOptions(brandOptions, 'موردی برای این بخش وجود ندارد.', '/products/brand')}
              </div>
            </div>

            <div className="w-1/4 h-full flex p-4 pr-12 gap-12">
              <div className="flex h-fit">
                <div className="h-fit w-full flex justify-start">
                  <p className="text-lg pt-10 text-black/50 font-bold text-nowrap">دسته بندی</p>
                </div>
              </div>
              <div className="flex justify-end items-start min-w-64 pt-10">
                {renderOptions(
                  categoryOptions,
                  'موردی برای این بخش وجود ندارد.',
                  '/products/category',
                )}
              </div>
            </div>

            <div className="w-full h-full flex p-4 pr-12 gap-12">
              <div className="flex h-fit">
                <div className="h-fit w-full flex justify-start">
                  <p className="text-lg pt-10 text-black/50 font-bold text-nowrap">ایونت ها</p>
                </div>
              </div>
              <div className="flex justify-end items-start min-w-64 pt-10">
                {renderOptions(eventOptions, 'ایونتی برای این بخش وجود ندارد.', '/products/events')}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default ProductDrawer
