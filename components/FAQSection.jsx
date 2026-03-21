import { motion } from 'framer-motion'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(null)

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  const faqs = [
    {
      question: 'سیاست مرجوعی چیست؟',
      answer: 'شما می‌توانید محصول را تا ۳۰ روز پس از خرید برای بازپرداخت کامل مرجوع کنید.',
    },
    {
      question: 'مدت زمان ارسال چقدر است؟',
      answer: 'ارسال معمولاً ۵ تا ۷ روز کاری طول می‌کشد.',
    },
    {
      question: 'آیا ارسال بین‌المللی دارید؟',
      answer:
        'بله، ما به بسیاری از کشورها ارسال بین‌المللی داریم. هزینه و زمان ارسال ممکن است متفاوت باشد.',
    },
    {
      question: 'چگونه سفارش خود را پیگیری کنم؟',
      answer: 'پس از ارسال سفارش، یک ایمیل با اطلاعات پیگیری برای شما ارسال خواهد شد.',
    },
    {
      question: 'چه روش‌های پرداختی پذیرفته می‌شود؟',
      answer: 'ما تمام کارت‌های بانکی عمده و پرداخت آنلاین را می‌پذیریم.',
    },
  ]

  return (
    <div className="bg-white p-8 mt-8 relative font-nian">
      <div className="absolute inset-0  rounded-lg transform scale-105 opacity-75 blur-lg"></div>
      <h3 className="text-3xl font-black text-gray-800 text-right mb-6 relative z-10">
        سوالات متداول
      </h3>
      <div className="space-y-4 relative z-10">
        {faqs.map((faq, index) => (
          <motion.div
            key={index}
            className={`border-b border-gray-200 ${
              openIndex === index ? 'bg-black text-white' : 'bg-white text-black'
            }  overflow-hidden`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <button
              onClick={() => toggleFAQ(index)}
              className="w-full flex justify-between items-center py-4 text-left focus:outline-none px-4"
            >
              <span className="text-lg font-semibold ">{faq.question}</span>
              {openIndex === index ? (
                <ChevronUp className="w-6 h-6 " />
              ) : (
                <ChevronDown className="w-6 h-6 " />
              )}
            </button>
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{
                height: openIndex === index ? 'auto' : 0,
                opacity: openIndex === index ? 1 : 0,
              }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            >
              <div className="px-4 py-2">
                <p
                  className={` ${
                    openIndex === index ? ' text-white' : ' text-black'
                  } `}
                >
                  {faq.answer}
                </p>
              </div>
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default FAQSection
