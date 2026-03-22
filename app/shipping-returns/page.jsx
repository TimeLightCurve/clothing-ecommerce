import NewsletterComponent from '@/components/HomepageComponents/NewsletterComponent'
import { Clock, DollarSign, RotateCcw, Truck } from 'lucide-react'
import Link from 'next/link'

const ShippingReturnsPage = () => {
  const shippingInfo = [
    {
      title: 'ارسال رایگان داخل کشور',
      description: 'برای همه سفارش‌های داخلی بالای ۱۰۰ دلار، ارسال رایگان ارائه می‌شود.',
      icon: <Truck className="w-8 h-8 text-black" />,
    },
    {
      title: 'ارسال بین‌المللی',
      description: 'ما به سراسر جهان ارسال داریم. هزینه‌ها هنگام ثبت سفارش محاسبه می‌شوند.',
      icon: <DollarSign className="w-8 h-8 text-black" />,
    },
    {
      title: 'زمان پردازش',
      description: 'سفارش‌ها معمولاً ظرف ۱ تا ۲ روز کاری ارسال می‌شوند.',
      icon: <Clock className="w-8 h-8 text-black" />,
    },
  ]

  const returnsInfo = [
    {
      title: 'مرجوعی ۳۰ روزه',
      description: 'برای بیشتر محصولات، امکان مرجوعی تا ۳۰ روز وجود دارد.',
      icon: <RotateCcw className="w-8 h-8 text-black" />,
    },
    {
      title: 'شرایط کالا',
      description: 'محصول باید استفاده‌نشده و در شرایط اولیه همراه با برچسب‌ها باشد.',
      icon: <Truck className="w-8 h-8 text-black" />,
    },
    {
      title: 'پردازش بازپرداخت',
      description: 'بازپرداخت‌ها معمولاً ظرف ۵ تا ۷ روز کاری انجام می‌شوند.',
      icon: <DollarSign className="w-8 h-8 text-black" />,
    },
  ]

  return (
    <div
      className="bg-gray-100 min-h-screen text-right font-nian"
      dir="rtl"
    >
      {/* Hero Section */}
      <header className="bg-black text-white border-b border-white/10">
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">ارسال و مرجوعی</h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-300">
            هرآنچه باید درباره قوانین ارسال و مرجوعی بدانید
          </p>
        </div>
      </header>

      {/* Shipping Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">اطلاعات ارسال</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {shippingInfo.map((info, index) => (
              <div
                key={index}
                className="bg-white border border-black shadow-lg p-6"
              >
                <div className="flex items-center justify-end mb-4 gap-4 flex-row-reverse">
                  {info.icon}
                  <h3 className="text-xl font-semibold">{info.title}</h3>
                </div>
                <p className="text-gray-600">{info.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Returns Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">سیاست مرجوعی</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {returnsInfo.map((info, index) => (
              <div
                key={index}
                className="bg-gray-100 border border-black shadow-lg p-6"
              >
                <div className="flex items-center justify-end mb-4 gap-4 flex-row-reverse">
                  {info.icon}
                  <h3 className="text-xl font-semibold">{info.title}</h3>
                </div>
                <p className="text-gray-600">{info.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Detailed Policy Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">توضیحات کامل</h2>
          <div className="bg-white border border-black shadow-lg p-8 max-w-3xl mx-auto">
            <h3 className="text-2xl font-semibold mb-4">سیاست ارسال</h3>
            <p className="mb-6">
              ما تلاش می‌کنیم همه سفارش‌ها را ظرف ۱ تا ۲ روز کاری پردازش و ارسال کنیم. سفارش‌های
              داخلی بالای ۱۰۰ دلار شامل ارسال رایگان هستند. برای سفارش‌های بین‌المللی، هزینه ارسال
              بر اساس مقصد و وزن بسته محاسبه می‌شود. لطفاً توجه داشته باشید که ممکن است عوارض و
              مالیات هنگام تحویل بر عهده مشتریان بین‌المللی باشد.
            </p>
            <h3 className="text-2xl font-semibold mb-4">سیاست مرجوعی</h3>
            <p className="mb-6">
              برای بیشتر محصولات، امکان مرجوعی تا ۳۰ روز وجود دارد. برای واجد شرایط بودن، محصول باید
              استفاده‌نشده بوده و در همان شرایط اولیه‌ای باشد که دریافت کرده‌اید. همچنین باید در
              بسته‌بندی اصلی خود باشد. برخی کالاها مانند سفارش‌های سفارشی یا کالاهای تخفیفی ممکن است
              شامل مرجوعی نشوند. اگر درباره محصول خاص خود سوالی دارید، با پشتیبانی مشتریان تماس
              بگیرید.
            </p>
            <Link
              href="/contact"
              className="bg-black text-white px-6 py-3 border border-black hover:bg-white hover:text-black transition duration-300 inline-block"
            >
              تماس با پشتیبانی مشتریان
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter Signup */}
      {/* <NewsletterComponent /> */}
    </div>
  )
}

export default ShippingReturnsPage
