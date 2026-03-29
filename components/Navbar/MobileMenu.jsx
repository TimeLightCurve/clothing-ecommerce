import { Button } from '@/components/ui/button'
import useNavigationStore from '@/store/navigationStore'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { adminLinks } from './adminLinks'

function isPersianText(value) {
  return /[\u0600-\u06FF\u0750-\u077F]/.test(value)
}

const MobileMenu = ({
  isOpen,
  setMenuClose,
  setProductModile,
  setAdminPanelMob,
  adminPanelMob,
  category,
  setCategory,
}) => {
  const { data: sessionData } = useSession()
  const router = useRouter()

  const navigationByType = useNavigationStore((state) => state.navigationByType)
  const loadingByType = useNavigationStore((state) => state.loadingByType)
  const fetchNavigation = useNavigationStore((state) => state.fetchNavigation)

  useEffect(() => {
    setCategory('')
  }, [setCategory])

  const [openTab, setOpenTab] = useState('men')

  const tabTitles = ['men', 'women', 'kid']
  const currentType = openTab

  const navigation = navigationByType[currentType] || { brands: [], categories: [], events: [] }
  const loading = Boolean(loadingByType[currentType])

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

  const eventOptions = useMemo(() => {
    return (navigation.events || [])
      .map((eventName) => [eventName.toLowerCase(), eventName])
      .map(([key, label]) => ({ key, label }))
      .sort((firstEvent, secondEvent) => firstEvent.label.localeCompare(secondEvent.label))
  }, [navigation.events])

  const createItemSlug = (value) => encodeURIComponent(value.trim().toLowerCase())

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const cachedNavigation = navigationByType[currentType]
    const hasCachedNavigation =
      Boolean(cachedNavigation?.brands?.length) ||
      Boolean(cachedNavigation?.categories?.length) ||
      Boolean(cachedNavigation?.events?.length)

    if (!hasCachedNavigation && !loadingByType[currentType]) {
      fetchNavigation(currentType)
    }
  }, [currentType, fetchNavigation, isOpen, loadingByType, navigationByType])

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={`flex w-full h-full justify-between  fixed top-0 left-0 z-50 bg-white font-nian `}
          initial={{ x: -500 }}
          animate={{ x: 0 }}
          exit={{ x: -500 }}
          transition={{ duration: 0.5, type: 'spring', stiffness: 120, damping: 30, mass: 1 }}
        >
          <div className="flex flex-col h-full w-full overflow-y-auto">
            <div className="flex justify-between items-center pt-2 ">
              <Button
                onClick={setMenuClose}
                variant="ghost"
                className=""
              >
                <X className="h-6 w-6" />
              </Button>
              <Image
                alt="s"
                onClick={() => router.push('/')}
                src="/logo-1.png"
                width={105}
                height={35}
                className="cursor-pointer p-3 relative  "
              />
            </div>

            <div className=" flex w-full h-14 border-b border-black/20 gap-12 px-8 ">
              {tabTitles.map((title, index) => {
                const faTitle = title === 'men' ? 'مردانه' : title === 'women' ? 'زنانه' : 'کودک'
                const isActive = openTab === title
                return (
                  <button
                    key={index}
                    className={`flex h-full w-fit items-end text-xl font-bold py-2 transition-colors ${
                      isActive ? 'text-black border-b border-black' : 'text-black/40'
                    }`}
                    onClick={() => {
                      setOpenTab(title)
                    }}
                  >
                    {faTitle}
                  </button>
                )
              })}
            </div>

            <div
              key={'brands'}
              className=" flex w-full px-8 gap-4 mt-8"
            >
              <h2 className="text-xl font-black text-black text-nowrap w-1/3">برند ها</h2>
              <ul className="flex w-2/3 flex-col gap-5 ">
                {brandOptions.map((brandOption) => {
                  const titleAlignmentClass = isPersianText(brandOption.label)
                    ? 'text-start font-nian text-lg '
                    : 'text-end font-poppins font-light text-xl pl-10'
                  return (
                    <li
                      key={brandOption.key}
                      onMouseEnter={() => setCategory(brandOption.key)}
                      onClick={setMenuClose}
                      className={` cursor-pointer ${titleAlignmentClass} ${
                        category === brandOption.key ? ' text-black/70  ' : null
                      }`}
                    >
                      <Link
                        href={`/products/brand/${createItemSlug(brandOption.label)}?type=${currentType}`}
                        className="pl-2 "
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

            <div
              key={'categories'}
              className=" flex w-full px-8 gap-4 mt-16"
            >
              <h2 className="text-xl font-black text-black text-nowrap w-1/3 ">دسته بندی</h2>
              <ul className="flex w-2/3 flex-col gap-6  ">
                {categoryOptions.map((categoryOption) => {
                  const titleAlignmentClass = isPersianText(categoryOption.label)
                    ? 'text-start font-nian text-lg'
                    : 'text-end font-poppins font-light text-xl pl-10'
                  return (
                    <li
                      key={categoryOption.key}
                      onMouseEnter={() => setCategory(categoryOption.key)}
                      onClick={setMenuClose}
                      className={` cursor-pointer ${titleAlignmentClass} font-bold ${
                        category === categoryOption.key ? ' text-black/70  ' : null
                      }`}
                    >
                      <Link
                        href={`/products/category/${createItemSlug(categoryOption.label)}?type=${currentType}`}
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

            <div
              key={'events'}
              className=" flex w-full px-8 gap-4 mt-16"
            >
              <h2 className="text-xl font-black text-black text-nowrap w-1/3 ">ایونت ها</h2>
              <ul className="flex w-2/3 flex-col gap-6">
                {eventOptions.map((eventOption) => {
                  const titleAlignmentClass = isPersianText(eventOption.label)
                    ? 'text-start font-nian text-lg'
                    : 'text-end font-poppins font-light text-xl pl-10'
                  return (
                    <li
                      key={eventOption.key}
                      onMouseEnter={() => setCategory(eventOption.key)}
                      onClick={setMenuClose}
                      className={` cursor-pointer ${titleAlignmentClass} font-bold ${
                        category === eventOption.key ? ' text-black/70  ' : null
                      }`}
                    >
                      <Link
                        href={`/products/events/${createItemSlug(eventOption.label)}?type=${currentType}`}
                        className="pl-2 text-xl"
                      >
                        {eventOption.label}
                      </Link>
                    </li>
                  )
                })}
                {!loading && eventOptions.length === 0 && (
                  <li className="text-lg text-slate-500">ایونتی برای این بخش وجود ندارد.</li>
                )}
                {loading && <li className="text-lg text-slate-500">در حال بارگذاری...</li>}
              </ul>
            </div>

            <ul
              key={'menu'}
              className="space-y-4 p-4 mt-8 "
            >
              {sessionData?.user?.admin && (
                <>
                  <li>
                    <Button
                      className="text-black text-xl font-black"
                      onClick={() => {
                        setAdminPanelMob(!adminPanelMob)
                        setProductModile(false)
                      }}
                      variant="buttonUnderline "
                    >
                      پنل مدیریت
                    </Button>
                  </li>
                  {adminPanelMob && (
                    <div className="mr-4 space-y-2">
                      {adminLinks.map((item) => (
                        <li key={item.key}>
                          <Button
                            onClick={setMenuClose}
                            variant="buttonMenuMobile"
                          >
                            <Link
                              href={item.href}
                              className=" text-lg font-semibold"
                            >
                              {item.label}
                            </Link>
                          </Button>
                        </li>
                      ))}
                    </div>
                  )}
                </>
              )}
              {/* <li>
            <Button
              onClick={setMenuClose}
              variant="buttonUnderline"
            >
              <Link href="/blog">Our Blog</Link>
            </Button>
          </li> */}
              <li>
                <Button
                  onClick={setMenuClose}
                  variant="buttonUnderline"
                >
                  <Link
                    href="/contact"
                    className="text-black text-xl font-black"
                  >
                    تماس با ما
                  </Link>
                </Button>
              </li>
              <li>
                <Button
                  onClick={setMenuClose}
                  variant="buttonUnderline"
                >
                  <Link
                    href="/about"
                    className="text-black text-xl font-black"
                  >
                    درباره ما
                  </Link>
                </Button>
              </li>
            </ul>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default MobileMenu
