import Image from 'next/image'
import Link from 'next/link'
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaTwitter } from 'react-icons/fa'
import { HiOutlineMail } from 'react-icons/hi'

const Footer = () => {
  const socialLinks = [
    {
      Icon: FaFacebookF,
      href: 'https://facebook.com/yourstonebrand',
      color: 'blue',
    },
    {
      Icon: FaTwitter,
      href: 'https://twitter.com/yourstonebrand',
      color: 'blue',
    },
    {
      Icon: FaInstagram,
      href: 'https://instagram.com/yourstonebrand',
      color: 'blue',
    },
    {
      Icon: FaLinkedinIn,
      href: 'https://linkedin.com/company/yourstonebrand',
      color: 'blue',
    },
  ]
  return (
    <footer
      dir="rtl"
      className="bg-black text-white text-right font-nian leading-relaxed [word-spacing:2px]"
    >
      <div className="mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand and description */}
          <div className="space-y-4 flex flex-col items-end">
            {/* <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-200">
              OtisStore
            </h2> */}
            <Image
              alt="s"
              // onClick={() => router.push('/')}
              src="/logo-2.png"
              width={305}
              height={255}
              className="cursor-pointer p-2 mx-8"
            />
            {/* <p className="text-gray-300">
              Crafting timeless elegance for the modern connoisseur.
            </p> */}
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-x font-semibold mb-4 pb-2">لینک‌های سریع</h3>
            <ul className="space-y-2">
              {[
                { label: 'خانه', href: '/' },
                { label: 'وبلاگ', href: '/blog' },
                { label: 'درباره ما', href: '/about' },
                { label: 'تماس با ما', href: '/contact' },
              ].map((item) => (
                <li key={item}>
                  <Link
                    href={item.href}
                    className="text-gray-300 hover:text-blue-300 transition duration-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-xl font-semibold mb-4 pb-2">خدمات مشتریان</h3>
            <ul className="space-y-2">
              {[
                { label: 'سوالات متداول', href: '/faq' },
                { label: 'ارسال و مرجوعی', href: '/shipping-returns' },
                // { label: 'گارانتی', href: '/warranty' },
                { label: 'حریم خصوصی', href: '/privacy-policy' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-gray-300 hover:text-blue-300 transition duration-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter Signup */}
          <div>
            <h3 className="text-lg font-semibold mb-4 pb-2">باخبر بمانید</h3>
            <p className="text-gray-300 mb-4">
              برای دریافت پیشنهادهای ویژه و به‌روزرسانی‌ها، عضو خبرنامه شوید.
            </p>
            <form className="flex flex-row-reverse">
              <input
                type="email"
                placeholder="ایمیل شما"
                className="flex-grow px-4 py-2 bg-white text-black text-right focus:outline-none focus:ring-2 focus:ring-none"
              />
              <button
                type="submit"
                className="bg-gray-500 hover:bg-blue-600 text-gray-900 font-bold py-2 px-4 transition duration-300"
              >
                <HiOutlineMail className="w-6 h-6" />
              </button>
            </form>
          </div>
        </div>

        {/* Social Media and Copyright */}
        <div className="mt-12 pt-8 flex flex-col sm:flex-row-reverse justify-between items-center">
          <div className="flex flex-row-reverse space-x-reverse gap-6 mb-4 sm:mb-0">
            {socialLinks.map(({ Icon, href, color }, index) => (
              <a
                key={index}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`text-gray-400 hover:text-${color}-400 transition duration-300 transform hover:scale-110`}
              >
                <Icon className="w-6 h-6" />
              </a>
            ))}
          </div>
          <p className="text-gray-400 text-base">
            © {new Date().getFullYear()} OTIS تمامی حقوق محفوظ است.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
