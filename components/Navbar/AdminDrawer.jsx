import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { adminLinks } from './adminLinks'

const AdminDrawer = ({ admin, category, setCategory }) => {
  return (
    <AnimatePresence>
      {admin && (
        <motion.div
          className="fixed inset-x-0 top-14 z-40 max-h-[calc(100vh-3.5rem)] overflow-y-auto border-b border-black/10 bg-white font-nian"
          dir="rtl"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          <motion.div
            className="flex min-h-[50vh] justify-start px-4 py-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: 'easeInOut' }}
          >
            <div className="flex h-full w-fit gap-12 px-24 py-4">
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
