import AboutHero from '@/public/about/About-Us-HERO.jpg'
import BeautyImg from '@/public/about/Beauty-ID-HERO-1024x683.jpg'
import OurValuesImg from '@/public/about/about-us-our-values.jpg'
import OurWayAltImg from '@/public/about/erling-persson-hennes.jpg'
import { Clock, Sparkles, TrendingUp, Users } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

const AboutPage = () => {
  const metrics = [
    { value: '200+', label: 'برند ها ' },
    { value: '17', label: 'پشتیبانی فعال' },
    // { value: '61', label: 'بازار فروش آنلاین' },
    { value: '3,370', label: 'محصول آنلاین' },
  ]

  const values = [
    {
      icon: <Clock className="w-10 h-10 text-black" />,
      title: 'کیفیت ماندگار',
      description:
        'ما محصولاتی را ارائه می‌دهیم که از نظر سبک و دوام، در گذر زمان ارزش خود را حفظ کنند.',
    },
    {
      icon: <Users className="w-10 h-10 text-black" />,
      title: 'مشتری در اولویت',
      description: 'رضایت شما اولویت ماست و تیم ما برای انتخاب بهترین گزینه‌ها در کنار شماست.',
    },
    {
      icon: <TrendingUp className="w-10 h-10 text-black" />,
      title: 'نوآوری مداوم',
      description: 'ما همواره در حال بهبود تجربه خرید و ارائه ایده‌های تازه در طراحی و سبک هستیم.',
    },
  ]

  const categories = [
    {
      name: 'لوکس',
      image: AboutHero,
      link: '/products/brand/rolex',
      description: 'انتخابی برای مخاطبانی که به ظرافت و جزئیات اهمیت می‌دهند.',
    },
    {
      name: 'اسپرت',
      image: BeautyImg,
      link: '/products/brand/patekphilipe',
      description: 'مدل‌هایی مناسب برای استایل روزمره و فعالیت‌های پرتحرک.',
    },
    {
      name: 'کلاسیک',
      image: OurValuesImg,
      link: '/products/brand/audemarspiguet',
      description: 'ترکیبی از اصالت، سادگی و ماندگاری در طراحی.',
    },
  ]

  return (
    <div
      className="bg-white min-h-screen text-right font-nian"
      dir="rtl"
    >
      <header className=" text-white ">
        <div className="flex flex-col items-end py-16">
          <div className=" gap-10 items-end ">
            <div className="flex flex-col items-end">
              <p className="ios-persian-title font-black text-black text-7xl mb-4 pr-8 text-right w-full ">
                درباره ما
              </p>
              <div className="">
                <Image
                  width={1920}
                  height={1080}
                  src={AboutHero}
                  alt="Otisstorefront"
                  className="w-full max-w-full h-[90vh] object-cover border border-black"
                />
              </div>
              <div className=" flex flex-col w-full md:w-1/2 px-4 md:px-0 pt-20">
                <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight text-black ">
                  درباره Otis
                </h1>
                <p className="text-xl md:text-2xl mb-8 text-black max-w-2xl">
                  از دل سلیقه، کیفیت و طراحی؛ تجربه‌ای حرفه‌ای و متمایز برای انتخاب محصولاتی که با
                  سبک شما هماهنگ باشند.
                </p>
                <div className="flex flex-wrap gap-4 justify-start">
                  <Link
                    href="/products/brand/rolex"
                    className="hover:bg-white  px-6 py-3 border border-black hover:text-black bg-black text-white transition duration-300"
                  >
                    مشاهده محصولات
                  </Link>
                  <Link
                    href="/contact"
                    className="border border-black text-black px-6 py-3 hover:bg-black/50 hover:text-white transition duration-300"
                  >
                    تماس با ما
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-2  mt-12 w-full md:w-1/2 px-4 md:px-0">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="bg-white text-black p-5 flex w-96 flex-col "
              >
                <p className="text-4xl md:text-9xl font-black mb-2">{metric.value}</p>
                <p className="text-lg text-black/70">{metric.label}</p>
              </div>
            ))}
          </div>
        </div>
      </header>

      <section className="bg-white pt-16 pb-0 md:py-16 ">
        <div className="flex flex-col ">
          <div className="flex flex-col gap-10 items-end">
            <p className="ios-persian-title font-black text-black text-7xl mb-4 pr-8 text-right w-full ">
              رویکرد ما
            </p>
            <div className="flex w-full ">
              <Image
                width={1920}
                height={1080}
                src={'/big/clothing-styles-around-the-world.jpg'}
                alt="Our way hero"
                className="w-full h-[100vh] object-cover border border-black"
              />
            </div>
            <div className="space-y-6 flex flex-col h-full w-full md:w-1/2 pt-8 px-4 md:px-0 justify-end">
              {/* <h2 className="text-3xl md:text-6xl font-black">رویکرد ما</h2> */}
              <p className="text-xl leading-8 text-gray-800">
                ما در تمام بازارهایی که در آن فعالیت می‌کنیم، به اصول، مسئولیت‌پذیری و انتخاب‌های
                آگاهانه پایبند هستیم. این نگاه باعث می‌شود اعتماد مشتریان را حفظ کنیم و تجربه‌ای
                قابل اتکا بسازیم.
              </p>
              <p className="text-xl leading-8 text-gray-800">
                همان‌طور که H&M Group «Our Way» را به‌عنوان خلاصه‌ای از ارزش‌ها و فرهنگ خود معرفی
                می‌کند، ما هم تلاش می‌کنیم مسیر مشخصی از کیفیت، شفافیت و احترام به مشتری داشته
                باشیم.
              </p>
              <Link
                href="/products/brand/rolex"
                className="flex w-fit bg-black text-white px-6 py-3 border border-black hover:bg-white hover:text-black transition duration-300"
              >
                مشاهده مجموعه
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className=" flex flex-col ">
          <h2 className="text-3xl md:text-6xl font-black text-right mb-12 mr-8">داستان ما</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-center">
            <div className=" col-span-2">
              <Image
                width={800}
                height={800}
                src={OurWayAltImg}
                alt="Founder's image"
                className="w-full object-cover border border-black "
              />
            </div>
            <div className="space-y-5 px-8 flex w-full md:w-3/4 h-full flex-col py-4 justify-end ">
              <p className="text-2xl leading-8 text-gray-800">
                Otisدر سال ۲۰۱۰ با یک هدف روشن شروع شد: دسترسی آسان‌تر به محصولاتی با کیفیت، طراحی
                دقیق و تجربه خرید قابل اعتماد برای علاقه‌مندان در سراسر جهان.
              </p>
              <p className="text-2xl leading-8 text-gray-800">
                امروز ما به یک مقصد آنلاین جدی برای مشتریانی تبدیل شده‌ایم که به جزئیات، کیفیت ساخت
                و تجربه خرید حرفه‌ای اهمیت می‌دهند.
              </p>
              <div className="flex items-center gap-3 text-xl text-gray-600">
                <Sparkles className="w-5 h-5 text-black" />
                <span>ما به سادگی، کیفیت و تجربه کاربری دقیق پایبندیم.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">ارزش‌های ما</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((value) => (
              <div
                key={value.title}
                className="bg-white border border-black shadow-lg p-6"
              >
                <div className="flex items-center justify-end gap-4 mb-4 flex-row-reverse">
                  {value.icon}
                  <h3 className="text-xl font-semibold">{value.title}</h3>
                </div>
                <p className="text-gray-700 leading-8">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 border-y border-black">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">مجموعه ما</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((category) => (
              <div
                key={category.name}
                className="bg-gray-100 border border-black shadow-lg overflow-hidden"
              >
                <Link href={category.link}>
                  <Image
                    src={category.image}
                    alt={category.name}
                    className="w-full h-64 object-cover"
                    width={700}
                    height={500}
                  />
                  <div className="p-6">
                    <h3 className="text-xl font-semibold mb-2">{category.name}</h3>
                    <p className="text-gray-700 leading-8">{category.description}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <Image
                width={800}
                height={800}
                src={OurWayAltImg}
                alt="Historical image"
                className="w-full object-cover border border-black shadow-lg"
              />
            </div>
            <div className="bg-white border border-black shadow-lg p-8">
              <div className="flex items-center justify-end gap-3 mb-4 flex-row-reverse">
                <Award className="w-10 h-10 text-black" />
                <h2 className="text-3xl md:text-4xl font-bold">چرا ما؟</h2>
              </div>
              <p className="text-lg leading-8 text-gray-800 mb-6">
                ما به شما کمک می‌کنیم تا محصولی انتخاب کنید که فقط زیبا نباشد، بلکه با نیاز، بودجه و
                سبک زندگی شما هم هماهنگ باشد.
              </p>
              <div className="space-y-3">
                {[
                  'انتخاب دقیق محصولات',
                  'طراحی ساده و قابل اعتماد',
                  'پشتیبانی و تجربه خرید شفاف',
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center justify-end gap-3 flex-row-reverse"
                  >
                    <Star className="w-5 h-5 text-black fill-black" />
                    <span className="text-gray-800">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section> */}

      <section className="bg-black text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">به خانواده Otisبپیوندید</h2>
          <p className="text-xl mb-8 text-gray-300 max-w-3xl mx-auto">
            امروز مجموعه‌ای را کشف کنید که بر پایه کیفیت، سلیقه و تجربه خرید حرفه‌ای ساخته شده است.
          </p>
          <Link
            href="/products/brand/rolex"
            className="bg-white text-black font-bold py-3 px-8 border border-white hover:bg-black hover:text-white transition duration-300 inline-block"
          >
            خرید کنید
          </Link>
        </div>
      </section>
    </div>
  )
}

export default AboutPage
