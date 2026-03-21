'use client'
import axios from 'axios'
import { Menu, SearchIcon, X } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import CartIcon from '../CartIcon'
import AdminDrawer from './AdminDrawer'
import MobileMenu from './MobileMenu'
import NavbarLinks from './NavbarLinks'
import ProductDrawer from './ProductDrawer'
import SearchDrawer from './SearchDrawer'
import SellerDrawer from './SellerDrawer'
import UserSection from './UserSection'

const Navbar = () => {
  const router = useRouter()
  const { data: session } = useSession()
  const [isOpen, setIsOpen] = useState(false)
  const [productOpen, setProductOpen] = useState(false)
  const [drawerSection, setDrawerSection] = useState('men')
  const [admin, setAdmin] = useState(false)
  const [seller, setSeller] = useState(false)
  const [adminPanelMob, setAdminPanelMob] = useState(false)
  const [productModile, setProductModile] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [category, setCategory] = useState('')
  const [searchTerm, setSearchTerm] = useState({ search: '' })
  const [resultArr, setResultArr] = useState([])
  const productDrawerCloseTimeoutRef = useRef(null)

  const firstTwelveItems = resultArr.slice(0, 12)
  const [isSearching, setIsSearching] = useState(false)
  const user = session?.user

  const handleMenuOpen = () => {
    setIsOpen(!isOpen)
  }

  const setProductModile1 = () => {
    setProductModile(!productModile)
  }

  const setAdminPanelMobile = () => {
    setAdminPanelMob(!adminPanelMob)
  }

  const setMenuClose = () => {
    setIsOpen(!isOpen)
  }

  const handleSearchClick = () => {
    setSearchOpen(true)
    closeProductDrawer()
  }

  const clearProductDrawerCloseTimeout = () => {
    if (productDrawerCloseTimeoutRef.current) {
      clearTimeout(productDrawerCloseTimeoutRef.current)
      productDrawerCloseTimeoutRef.current = null
    }
  }

  const openProductDrawer = (section) => {
    clearProductDrawerCloseTimeout()
    setDrawerSection(section)
    setProductOpen(true)
  }

  const keepProductDrawerOpen = () => {
    clearProductDrawerCloseTimeout()
    setProductOpen(true)
  }

  const closeProductDrawer = () => {
    clearProductDrawerCloseTimeout()
    setProductOpen(false)
  }

  const scheduleCloseProductDrawer = () => {
    clearProductDrawerCloseTimeout()
    productDrawerCloseTimeoutRef.current = setTimeout(() => {
      setProductOpen(false)
      productDrawerCloseTimeoutRef.current = null
    }, 500)
  }
  

  function debounce(func, timeout = 1000) {
    let timer
    return (...args) => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        func.apply(this, args)
      }, timeout)
    }
  }

  const debounceSearch = debounce((currentSearchTerm) => {
    handleSubmit(currentSearchTerm)
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setSearchTerm((prevState) => ({ ...prevState, [name]: value }))
    debounceSearch(value)
  }

  const handleSubmit = async (search) => {
    if (!search) return
    setIsSearching(true)
    try {
      const res = await axios.get(`/api/products/${search}`)
      setIsSearching(false)
      if (res.status === 200) {
        setResultArr(res.data)
      }
    } catch (error) {
      setIsSearching(false)
      console.log(error)
    }
  }

  const handleSearchClose = () => {
    setSearchOpen(false)
    setIsOpen(false)
  }

  useEffect(() => {
    if (searchTerm.search !== '') {
      handleSubmit(searchTerm.search)
    }
    if (searchTerm.search === '') {
      setResultArr([])
    }
  }, [searchTerm])

  useEffect(() => {
    return () => {
      clearProductDrawerCloseTimeout()
    }
  }, [])

  return (
    <div className="z-40">
      <div className="w-full bg-white h-14 z-20">
        <div className="pl-2 pt-2 md:hidden">
          {isOpen ? (
            <X
              onClick={handleMenuOpen}
              size={40}
            />
          ) : (
            <Menu
              onClick={handleMenuOpen}
              size={40}
            />
          )}
        </div>
        <div className="hidden md:flex flex-row-reverse justify-between">
          <SearchDrawer
            searchOpen={searchOpen}
            searchTerm={searchTerm}
            handleChange={handleChange}
            handleSearchClose={handleSearchClose}
            firstTwelveItems={firstTwelveItems}
            resultArr={resultArr}
          />
          <ProductDrawer
            productOpen={productOpen}
            category={category}
            setCategory={setCategory}
            section={drawerSection}
            keepProductDrawerOpen={keepProductDrawerOpen}
            scheduleCloseProductDrawer={scheduleCloseProductDrawer}
          />

          <div className="flex flex-row-reverse justify-center items-center gap-8 z-40 ml-12">
            <CartIcon />
            <SearchIcon
              className=" h-6 w-6"
              onClick={handleSearchClick}
              placeholder="Search..."
            />
            <UserSection session={session} />
          </div>

          <div className="flex flex-row-reverse mr-4 items-center">
            <NavbarLinks
              session={session}
              openProductDrawer={openProductDrawer}
              scheduleCloseProductDrawer={scheduleCloseProductDrawer}
              closeProductDrawer={closeProductDrawer}
              setAdmin={setAdmin}
              setSeller={setSeller}
            />
            <Image
              alt="s"
              onClick={() => router.push('/')}
              src="/logo-1.png"
              width={105}
              height={35}
              className="cursor-pointer p-2 mx-8"
            />
          </div>
        </div>
      </div>
      <div
        onMouseEnter={() => setSeller(true)}
        onMouseLeave={() => setSeller(false)}
      >
        <SellerDrawer
          seller={seller}
          category={category}
          setCategory={setCategory}
        />
      </div>
      <div
        onMouseEnter={() => setAdmin(true)}
        onMouseLeave={() => setAdmin(false)}
      >
        <AdminDrawer
          admin={admin}
          category={category}
          setCategory={setCategory}
        />
      </div>
      <MobileMenu
        isOpen={isOpen}
        setMenuClose={setMenuClose}
        searchOpen={searchOpen}
        setSearchOpen={setSearchOpen}
        searchTerm={searchTerm}
        handleChange={handleChange}
        handleSearchClose={handleSearchClose}
        firstTwelveItems={firstTwelveItems}
        resultArr={resultArr}
        productModile={productModile}
        setProductModile={setProductModile}
        setAdminPanelMob={setAdminPanelMob}
        session={session}
        user={user}
        adminPanelMob={adminPanelMob}
      />
    </div>
  )
}

export default Navbar
