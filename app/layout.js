import '@/app/globals.css'
import AuthProvider from '@/components/AuthProvider'
import CustomerServiceChat from '@/components/CustomerServiceChat'
import Footer from '@/components/Footer/Footer'
import Navbar from '@/components/Navbar/Navbar'
import { Inter, Mulish, Playfair_Display, Poppins, Roboto } from 'next/font/google'
import localFont from 'next/font/local'

const mulsih = Mulish({ subsets: ['latin'] })
const inter = Inter({ subsets: ['latin'] })
const poppins = Poppins({ subsets: ['latin'], weight: '400' })
const roboto = Roboto({ subsets: ['latin'], weight: '400' })
const playfair = Playfair_Display({ subsets: ['latin'] })
const nian = localFont({
  src: [
    {
      path: '../public/fonts/nian/Nian ExtraLight.ttf',
      weight: '200',
      style: 'normal',
    },
    {
      path: '../public/fonts/nian/Nian Light.ttf',
      weight: '300',
      style: 'normal',
    },
    {
      path: '../public/fonts/nian/Nian.ttf',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../public/fonts/nian/Nian Thin.ttf',
      weight: '100',
      style: 'normal',
    },
    {
      path: '../public/fonts/nian/Nian SemiBold.ttf',
      weight: '600',
      style: 'normal',
    },

    {
      path: '../public/fonts/nian/Nian Bold.ttf',
      weight: '700',
      style: 'normal',
    },

    {
      path: '../public/fonts/nian/Nian Black.ttf',
      weight: '800',
      style: 'normal',
    },
  ],
  variable: '--font-nian',
})

export const metadata = {
  title: 'OtiserceApp',
  description: 'Otiserce Store that sells Stones!',
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className="w-full "
    >
      <body
        className={`${poppins.className} ${nian.variable} m-0 w-full min-h-screen bg-white leading-relaxed antialiased`}
      >
        <AuthProvider>
          <Navbar />
          <div className="flex min-h-screen w-full flex-col py-14">{children}</div>
          <Footer />
          <CustomerServiceChat />
        </AuthProvider>
      </body>
    </html>
  )
}
