'use client'
import NewsletterComponent from '@/components/HomepageComponents/NewsletterComponent'
import { ChevronDown, ChevronUp } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

const FAQPage = () => {
  const faqs = [
    {
      question: 'چه نوع محصولاتی ارائه می‌دهید؟',
      answer:
        'ما مجموعه‌ای متنوع از محصولات را ارائه می‌دهیم که شامل مدل‌های لوکس، هوشمند، کلاسیک و اسپرت می‌شود. این مجموعه با برندها و سبک‌های مختلف برای سلیقه‌ها و موقعیت‌های گوناگون طراحی شده است.',
    },
    {
      question: 'چطور سایز مناسب را انتخاب کنم؟',
      answer:
        'برای انتخاب سایز مناسب، دور مچ خود را با متر نرم اندازه بگیرید. به طور کلی، سایز ۳۸ تا ۴۲ میلی‌متر برای بیشتر آقایان مناسب است و ۲۸ تا ۳۴ میلی‌متر معمولاً برای خانم‌ها انتخاب می‌شود. البته سلیقه شخصی هم در انتخاب سایز نقش مهمی دارد.',
    },
    {
      question: 'آیا ارسال بین‌المللی دارید؟',
      answer:
        'بله، ما به بیشتر کشورها ارسال بین‌المللی داریم. هزینه ارسال و زمان تحویل بسته به مقصد متفاوت است و هنگام ثبت سفارش می‌توانید گزینه‌های موجود را مشاهده کنید.',
    },
    {
      question: 'شرایط مرجوعی چگونه است؟',
      answer:
        'برای بیشتر محصولات، امکان مرجوعی تا ۳۰ روز وجود دارد. محصول باید استفاده نشده باشد، در شرایط اولیه خود قرار داشته باشد و تمام بسته‌بندی و مدارک اصلی همراه آن باشد. سفارش‌های سفارشی ممکن است شامل مرجوعی نشوند. برای جزئیات بیشتر به صفحه ارسال و مرجوعی مراجعه کنید.',
    },
    {
      question: 'چطور از محصول خود نگهداری کنم؟',
      answer:
        'برای نگهداری بهتر، محصول را به‌صورت منظم با یک پارچه نرم تمیز کنید، از قرار دادن آن در دمای بسیار بالا یا پایین و میدان‌های مغناطیسی خودداری کنید. اگر محصول شما نیاز به سرویس دوره‌ای دارد، آن را طبق توصیه سازنده انجام دهید. همچنین همیشه دستورالعمل نگهداری همان محصول را در نظر بگیرید.',
    },
  ]

  const [openIndex, setOpenIndex] = React.useState(null)

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <div
      className="bg-gray-100 min-h-screen text-right font-nian"
      dir="rtl"
    >
      {/* Hero Section */}
      <header className="bg-black text-white border-b border-white/10">
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">سوالات متداول</h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-300">
            پاسخ سوالات رایج درباره محصولات و خدمات ما را اینجا پیدا کنید
          </p>
        </div>
      </header>

      {/* FAQ Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="mb-2"
              >
                <button
                  className="flex flex-row justify-between items-center w-full bg-white p-6 border border-black shadow-md hover:shadow-lg transition duration-300"
                  onClick={() => toggleFAQ(index)}
                >
                  <h3 className="text-xl font-semibold text-right">{faq.question}</h3>
                  {openIndex === index ? (
                    <ChevronUp className="w-6 h-6 text-black" />
                  ) : (
                    <ChevronDown className="w-6 h-6 text-black" />
                  )}
                </button>
                {openIndex === index && (
                  <div className="bg-white mt-2 p-6 border border-black shadow-md">
                    <p className="text-gray-600">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 bg-white border-t border-black">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-8">هنوز سوالی دارید؟</h2>
          <p className="text-xl mb-8 text-gray-700">
            ما اینجا هستیم تا کمک کنیم. برای دریافت راهنمایی با پشتیبانی مشتریان تماس بگیرید.
          </p>
          <Link
            href="/contact"
            className="bg-black text-white px-6 py-3 border border-black hover:bg-white hover:text-black transition duration-300"
          >
            تماس با ما
          </Link>
        </div>
      </section>

      {/* Newsletter Signup */}
      {/* <NewsletterComponent /> */}
    </div>
  )
}

export default FAQPage
