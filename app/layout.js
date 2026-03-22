import '@/app/globals.css'
import AuthProvider from '@/components/AuthProvider'
import Footer from '@/components/Footer/Footer'
import Navbar from '@/components/Navbar/Navbar'
import { Theme } from '@radix-ui/themes'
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
    >
      <body
        className={`${poppins.className} ${nian.variable} leading-relaxed [word-spacing:2px] antialiased`}
        suppressContentEditableWarning
        suppressHydrationWarning
      >
        <AuthProvider>
          <Theme
            panelBackground="solid"
            radius="large"
            scaling="110%"
          >
            <Navbar />
            {children}

            <Footer />
          </Theme>
        </AuthProvider>
      </body>
    </html>
  )
}
