import AuthProvider from '@/components/AuthProvider'
import Footer from '@/components/Footer/Footer'
import Navbar from '@/components/Navbar/Navbar'
import { Theme } from '@radix-ui/themes'
import { Inter, Mulish, Playfair_Display, Poppins } from 'next/font/google'
import '@/app/globals.css'

const mulsih = Mulish({ subsets: ['latin'] })
const inter = Inter({ subsets: ['latin'] })
const poppins = Poppins({ subsets: ['latin'], weight: '400' })
const playfair = Playfair_Display({ subsets: ['latin'] })

export const metadata = {
  title: 'EcommerceApp',
  description: 'Ecommerce Store that sells Stones!',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={poppins.className}
        suppressContentEditableWarning
        suppressHydrationWarning
      >
        <AuthProvider>
          <Theme
          panelBackground='solid'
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
