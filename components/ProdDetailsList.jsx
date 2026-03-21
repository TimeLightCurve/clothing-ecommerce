'use client'

import { Minus, Plus } from 'lucide-react'
import { useState } from 'react'

const AccordionItem = ({ title, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="border-t border-stone-200">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between py-5 text-right"
      >
        <span className="text-base font-semibold uppercase tracking-widest text-stone-900">
          {title}
        </span>
        {open ? (
          <Minus
            size={16}
            className="shrink-0"
          />
        ) : (
          <Plus
            size={16}
            className="shrink-0"
          />
        )}
      </button>

      {open && <div className="pb-6 text-base leading-relaxed text-stone-600">{children}</div>}
    </div>
  )
}

const ProdDetailsList = ({ product }) => {
  const rawProperties = product?.properties

  const properties =
    rawProperties instanceof Map
      ? Array.from(rawProperties.entries())
      : rawProperties && typeof rawProperties === 'object'
        ? Object.entries(rawProperties)
        : []

  const hasDescription = !!product?.description
  const hasProperties = properties.length > 0

  if (!hasDescription && !hasProperties) return null

  return (
    <div className="w-full px-6 md:px-36 xl:px-64 mt-4 pb-10 border-b border-stone-200 font-nian ">
      {hasDescription && (
        <AccordionItem title="توضیحات و اندازه">
          <p className="whitespace-pre-line">{product.description}</p>
        </AccordionItem>
      )}

      {hasProperties && (
        <AccordionItem
          title="جنس و مشخصات"
          defaultOpen={true}
        >
          <div className="divide-y divide-stone-100 border border-stone-100 rounded-sm overflow-hidden">
            {properties.map(([key, value], i) => (
              <div
                key={key}
                className={`flex items-start gap-4 px-4 py-3 text-sm ${
                  i % 2 === 0 ? 'bg-white' : 'bg-stone-50'
                }`}
              >
                <span className="w-2/5 shrink-0 font-medium capitalize tracking-wide text-stone-700">
                  {key}
                </span>
                <span className="text-stone-600">{value}</span>
              </div>
            ))}
          </div>
        </AccordionItem>
      )}

      <AccordionItem title="ارسال و پرداخت">
        <p>
          ارسال رایگان برای سفارش‌های بالای ۵۰ هزار تومان. ارسال سریع در هنگام تسویه حساب موجود است.
          مرجوعی تا ۳۰ روز پس از تحویل پذیرفته می‌شود — محصولات باید استفاده نشده و در بسته‌بندی
          اصلی باشند.
        </p>
      </AccordionItem>
    </div>
  )
}

export default ProdDetailsList
