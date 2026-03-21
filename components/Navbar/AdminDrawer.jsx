import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'

const adminLinks = [
  { key: 'create', label: 'ایجاد محصول', href: '/create' },
  { key: 'orders', label: 'سفارش ها', href: '/orders' },
  { key: 'products', label: 'محصولات', href: '/products' },
  { key: 'sellers', label: 'فروشندگان', href: '/sellers' },
]

const AdminDrawer = ({ admin, category, setCategory }) => {
  return (
    <AnimatePresence>
      {admin && (
        <motion.div
          className="h-[50vh] w-full bg-white absolute font-nian z-10"
          dir="rtl"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: '50vh' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          <motion.div
            className="flex justify-start w-full h-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: 'easeInOut' }}
          >
            <div className="w-fit h-full flex p-4 px-24 gap-12">
              <div className="flex h-fit">
                <div className="h-fit w-full flex justify-start">
                  <p className="text-lg pt-10 text-black/50 font-bold text-nowrap">مدیریت</p>
                </div>
              </div>
              <div className="flex justify-start items-start min-w-40 pt-10">
                <ul className="flex flex-col w-full gap-3">
                  {adminLinks.map((item) => (
                    <li
                      key={item.key}
                      onMouseEnter={() => setCategory(item.key)}
                      className={`text-xl w-[80%] cursor-pointer ${
                        category === item.key ? ' text-black/70  ' : null
                      }`}
                    >
                      <Link
                        href={item.href}
                        className="pl-2 text-xl"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default AdminDrawer
