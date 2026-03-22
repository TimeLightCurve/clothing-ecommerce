import Link from 'next/link'

export default function PrivacyPolicyPage() {
  return (
    <div
      className="bg-gray-100 min-h-screen text-right font-nian"
      dir="rtl"
    >
      {/* Hero Section */}
      <header className="bg-black text-white border-b border-white/10">
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">حریم خصوصی</h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-300">
            نحوه حفاظت و استفاده از اطلاعات شما
          </p>
        </div>
      </header>

      {/* Privacy Policy Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto bg-white border border-black shadow-lg p-8">
            <h2 className="text-2xl font-bold mb-4">1. مقدمه</h2>
            <p className="mb-6">
              در <span className=" font-black ">اوتیس</span>، ما متعهد به حفاظت از حریم خصوصی شما و
              امنیت اطلاعات شخصی‌تان هستیم. این سیاست حریم خصوصی توضیح می‌دهد که چگونه اطلاعات شما
              را هنگام بازدید از وب‌سایت یا ثبت خرید جمع‌آوری، استفاده، افشا و محافظت می‌کنیم.
            </p>

            <h2 className="text-2xl font-bold mb-4">2. اطلاعاتی که جمع‌آوری می‌کنیم</h2>
            <p className="mb-4">ما ممکن است انواع زیر از اطلاعات را جمع‌آوری کنیم:</p>
            <ul className="list-disc pr-6 mb-6 space-y-2">
              <li>اطلاعات شخصی (مانند نام، ایمیل و آدرس ارسال)</li>
              <li>اطلاعات پرداخت (مانند جزئیات کارت بانکی و آدرس صورتحساب)</li>
              <li>اطلاعات دستگاه و مرورگر</li>
              <li>داده‌های استفاده و ترجیحات</li>
            </ul>

            <h2 className="text-2xl font-bold mb-4">3. نحوه استفاده از اطلاعات شما</h2>
            <p className="mb-4">ما از اطلاعات شما برای موارد زیر استفاده می‌کنیم:</p>
            <ul className="list-disc pr-6 mb-6 space-y-2">
              <li>پردازش و تکمیل سفارش‌ها</li>
              <li>ارتباط با شما درباره خریدها و حساب کاربری</li>
              <li>بهبود وب‌سایت و خدمات</li>
              <li>ارسال پیشنهادهای تبلیغاتی و به‌روزرسانی‌ها با رضایت شما</li>
            </ul>

            <h2 className="text-2xl font-bold mb-4">4. حفاظت از داده‌ها</h2>
            <p className="mb-6">
              ما مجموعه‌ای از تدابیر امنیتی را برای حفظ ایمنی اطلاعات شخصی شما اجرا می‌کنیم. اطلاعات
              شما در شبکه‌های ایمن نگهداری می‌شود و فقط افراد محدودی که دسترسی ویژه دارند می‌توانند
              به آن دسترسی داشته باشند.
            </p>

            <h2 className="text-2xl font-bold mb-4">5. کوکی‌ها</h2>
            <p className="mb-6">
              ما از کوکی‌ها برای بهبود تجربه مرور، تحلیل ترافیک سایت و شخصی‌سازی محتوا استفاده
              می‌کنیم. شما می‌توانید کوکی‌ها را از طریق تنظیمات مرورگر غیرفعال کنید، اما این کار
              ممکن است روی استفاده از برخی امکانات سایت تأثیر بگذارد.
            </p>

            <h2 className="text-2xl font-bold mb-4">6. افشای اطلاعات به اشخاص ثالث</h2>
            <p className="mb-6">
              ما اطلاعات شناسایی شخصی شما را نمی‌فروشیم، مبادله نمی‌کنیم و به اشخاص ثالث منتقل
              نمی‌کنیم مگر اینکه از قبل به کاربران اطلاع داده باشیم. این مورد شامل ارائه‌دهندگان
              خدمات میزبانی و سایر طرف‌هایی که در اداره وب‌سایت، انجام کسب‌وکار یا ارائه خدمات به
              کاربران ما کمک می‌کنند، نمی‌شود.
            </p>

            <h2 className="text-2xl font-bold mb-4">7. حقوق شما</h2>
            <p className="mb-6">
              شما حق دارید به اطلاعات شخصی خود دسترسی داشته باشید، آن را اصلاح کنید یا حذف نمایید.
              اگر می‌خواهید از این حقوق استفاده کنید یا درباره شیوه‌های حفظ حریم خصوصی ما سوالی
              دارید، لطفاً از طریق اطلاعات زیر با ما تماس بگیرید.
            </p>

            <h2 className="text-2xl font-bold mb-4">8. تغییرات این سیاست</h2>
            <p className="mb-6">
              ممکن است سیاست حریم خصوصی ما از زمان به زمان به‌روزرسانی شود. هرگونه تغییر از طریق
              انتشار نسخه جدید در این صفحه و به‌روزرسانی تاریخ «آخرین به‌روزرسانی» اطلاع‌رسانی خواهد
              شد.
            </p>

            <h2 className="text-2xl font-bold mb-4">9. تماس با ما</h2>
            <p className="mb-6">
              اگر درباره این سیاست حریم خصوصی سوالی دارید، لطفاً با ما تماس بگیرید:
            </p>
            <address className="not-italic mb-6 leading-8">
              OtisStone
              <br />
              123 Stone Street
              <br />
              Timekeeping City, TC 12345
              <br />
              Email: privacy@Otisstone.com
              <br />
              Phone: (123) 456-7890
            </address>

            <p className="text-sm text-gray-600">آخرین به‌روزرسانی: 5 آگوست 2024</p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-white border-t border-black">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-8">هنوز سوالی دارید؟</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto text-gray-700">
            اگر درباره سیاست حریم خصوصی ما یا نحوه مدیریت اطلاعاتتان سوالی دارید، لطفاً با ما تماس
            بگیرید.
          </p>
          <Link
            href="/contact"
            className="bg-black text-white px-6 py-3 border border-black hover:bg-white hover:text-black transition duration-300 inline-block"
          >
            تماس با ما
          </Link>
        </div>
      </section>
    </div>
  )
}
