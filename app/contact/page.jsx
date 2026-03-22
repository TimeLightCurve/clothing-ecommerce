// import ContactHero from '@/public/contact-hero.jpg'
import ContactOffice from '@/public/contact-office.jpg'
import { Clock, Headphones, Mail, MapPin, MessageCircle, Phone, Send, Video } from 'lucide-react'
import Image from 'next/image'
const ContactPage = () => {
  return (
    <div
      className="bg-white min-h-screen text-right font-nian"
      dir="rtl"
    >
      {/* Hero Section */}
      {/* <header className="bg-black text-white border-b border-white/10">
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">تماس با EcomStone</h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-300">
            ما اینجا هستیم تا در انتخاب و پشتیبانی به شما کمک کنیم
          </p>
          <Image
            width={800}
            height={400}
            src={ContactHero}
            alt="EcomStone support team"
            className="border border-white/10 shadow-lg mx-auto"
          />
        </div>
      </header> */}

      {/* Contact Information Section */}
      <section className="py-16">
        <div className=" mx-auto px-8">
          <h2 className="text-3xl md:text-6xl font-black text-right mb-12">راه‌های ارتباطی</h2>
          <div className="flex flex-col gap-8">
            <div className=" p-2 text-right">
              {/* <MapPin className="w-12 h-12 mx-auto mb-4 text-black" /> */}
              <h3 className="text-2xl font-bold mb-2">آدرس ما</h3>
              <p>123 Stone Street, Timepiece City, TC 12345</p>
            </div>
            <div className=" p-2 text-right">
              {/* <Phone className="w-12 h-12 mx-auto mb-4 text-black" /> */}
              <h3 className="text-2xl font-bold mb-2">تماس تلفنی</h3>
              <p>(123) 456-7890</p>
            </div>
            <div className=" p-2 text-right">
              {/* <Mail className="w-12 h-12 mx-auto mb-4 text-black" /> */}
              <h3 className="text-2xl font-bold mb-2">ایمیل</h3>
              <p>support@ecomstone.com</p>
            </div>
            <div className=" p-2 text-right">
              {/* <Clock className="w-12 h-12 mx-auto mb-4 text-black" /> */}
              <h3 className="text-2xl font-bold mb-2">ساعات کاری</h3>
              <p>
                شنبه تا چهارشنبه: ۹ صبح تا ۶ عصر
                <br />
                پنجشنبه و جمعه: ۱۰ صبح تا ۴ عصر
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Support Channels Section */}
      <section className="bg-white py-16 border-y border-black">
        <div className=" mx-auto px-8">
          <div className="flex flex-col md:flex-row-reverse items-center gap-8">
            <div className="md:w-1/2 mb-8 md:mb-0">
              <Image
                width={500}
                height={500}
                src={ContactOffice}
                alt="Our support team"
                className="border border-black shadow-lg"
              />
            </div>
            <div className="md:w-1/2 ">
              <h2 className="text-3xl md:text-4xl font-black mb-8">راه‌های پشتیبانی</h2>
              <div className="space-y-6">
                <div className="flex items-center flex-row">
                  <MessageCircle className="w-8 h-8 text-black ml-4" />
                  <div>
                    <h3 className="text-xl font-semibold">چت زنده</h3>
                    <p>پاسخ فوری از تیم پشتیبانی دریافت کنید</p>
                  </div>
                </div>
                <div className="flex items-center flex-row">
                  <Video className="w-8 h-8 text-black ml-4" />
                  <div>
                    <h3 className="text-xl font-semibold">مشاوره ویدیویی</h3>
                    <p>یک تماس ویدیویی با کارشناسان ما برنامه‌ریزی کنید</p>
                  </div>
                </div>
                <div className="flex items-center flex-row">
                  <Headphones className="w-8 h-8 text-black ml-4" />
                  <div>
                    <h3 className="text-xl font-semibold">پشتیبانی تلفنی</h3>
                    <p>برای دریافت کمک فوری با ما تماس بگیرید</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16">
        <div className="  px-8 flex flex-col items-start">
          <h2 className="text-3xl md:text-4xl font-black text-right mb-12">سوالات متداول</h2>
          <div className="max-w-3xl flex flex-col items-start">
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-2">گزینه‌های ارسال شما چیست؟</h3>
              <p>ما ارسال عادی (۵ تا ۷ روز کاری) و ارسال سریع (۲ تا ۳ روز کاری) ارائه می‌دهیم.</p>
            </div>
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-2">آیا ارسال بین‌المللی دارید؟</h3>
              <p>
                بله، ما به بیشتر کشورهای جهان ارسال داریم. هزینه و زمان تحویل بسته به مقصد متفاوت
                است.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">شرایط مرجوعی چگونه است؟</h3>
              <p>
                برای بیشتر کالاها، امکان مرجوعی تا ۳۰ روز وجود دارد. برای جزئیات بیشتر به صفحه
                مرجوعی مراجعه کنید.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="bg-black text-white py-16 border-t border-white/10">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">با Otis به‌روز بمانید</h2>
          <p className="text-xl mb-8 text-gray-300">
            برای دریافت آخرین اخبار و پیشنهادهای ویژه، در خبرنامه ما عضو شوید.
          </p>
          <form className="max-w-md mx-auto flex flex-row-reverse">
            <input
              type="email"
              placeholder="ایمیل خود را وارد کنید"
              className="flex-grow p-2 border border-white bg-white text-black text-right"
            />
            <button
              type="submit"
              className="bg-white text-black font-bold py-2 px-6 border border-white hover:bg-black hover:text-white transition duration-300"
            >
              <Send className="w-6 h-6" />
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}

export default ContactPage
