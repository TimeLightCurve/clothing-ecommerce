import { Button } from '@/components/ui/button'
import Link from 'next/link'


const NavbarLinks = ({
  session,
  openProductDrawer,
  scheduleCloseProductDrawer,
  closeProductDrawer,
  setAdmin,
  setSeller,
}) => {
  
  return (
    <ul className="flex h-full items-center">
      <li className="">
        <Button
          onMouseEnter={() => openProductDrawer('men')}
          onMouseLeave={scheduleCloseProductDrawer}
          // onClick={() => setProductOpen((prev) => !prev)}
        >
          <span className="text-lg font-nian font-black no-underline transition-all duration-300 hover:text-black text-black/40">
            مردانه
          </span>
        </Button>
      </li>
      <li className="">
        <Button
          onMouseEnter={() => openProductDrawer('women')}
          onMouseLeave={scheduleCloseProductDrawer}
        >
          <span className="text-lg font-nian font-black no-underline transition-all duration-300 hover:text-black text-black/40">
            زنانه
          </span>
        </Button>
      </li>
      <li className="">
        <Button
          onMouseEnter={() => openProductDrawer('kid')}
          onMouseLeave={scheduleCloseProductDrawer}
        >
          <span className="text-lg font-nian font-black no-underline transition-all duration-300 hover:text-black text-black/40">
            کودک
          </span>
        </Button>
      </li>
      <li className="">
        <Button onMouseEnter={closeProductDrawer}>
          <Link href="/about">
            <span className="text-lg font-nian font-black no-underline transition-all duration-300 hover:text-black text-black/40">
              درباره ما
            </span>
          </Link>
        </Button>
      </li>
      {/* {session?.user && !session?.user?.admin && !session?.user?.seller && (
        <li className="">
          <Button>
            <Link href="/register-seller">
              <span className="text-lg font-nian font-black no-underline transition-all duration-300 hover:text-black text-black/40">
                Become a seller
              </span>
            </Link>
          </Button>
        </li>
      )} */}
      {session?.user?.seller && !session?.user?.admin && (
        <li className="">
          <Button
            onMouseEnter={() => {
              closeProductDrawer()
              setSeller(true)
            }}
            onClick={() => setSeller((prev) => !prev)}
          >
            <span className="text-lg font-nian font-black  no-underline transition-all duration-300 hover:text-emerald-600/90 text-black/60">
              پنل فروشنده
            </span>
          </Button>
        </li>
      )}
      {session?.user?.admin && (
        <li className="">
          <Button
            onMouseEnter={() => {
              closeProductDrawer()
              setAdmin(true)
            }}
            onMouseLeave={() => setAdmin(false)}
            onClick={() => setAdmin((prev) => !prev)}
          >
            <span className="text-lg font-nian font-black no-underline transition-all duration-300 hover:text-emerald-600/90 text-black/60">
              پنل مدیریت
            </span>
          </Button>
        </li>
      )}
    </ul>
  )
}

export default NavbarLinks
