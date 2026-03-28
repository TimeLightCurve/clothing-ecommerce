import { Button } from '@/components/ui/button'
import formatToFa from '@/utils/formatNumber'
import { ChevronRight, Star } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Input } from '../ui/input'

const SearchDrawer = ({
  searchOpen,
  searchTerm,
  handleChange,
  handleSearchClose,
  firstTwelveItems,
  resultArr,
}) => {
  return (
    searchOpen && (
      <div
        className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-8 pt-20"
        dir="rtl"
        onClick={() => handleSearchClose()}
      >
        <div
          className="w-full max-w-4xl max-h-[80vh] overflow-hidden border border-black/10 bg-white font-nian shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="border-b border-black/10 bg-white px-6 py-5">
            <h2 className="mb-4 text-3xl font-bold text-black">جستجوی محصولات</h2>
            <form className="relative">
              <Input
                type="text"
                name="search"
                id="search"
                value={searchTerm.search}
                onChange={handleChange}
                placeholder="برای پیدا کردن محصول مورد نظر جستجو کنید..."
                className="w-full rounded-none border-black/10 bg-white py-2.5 pl-4 pr-12 text-right text-lg text-black placeholder:text-black/40 focus-visible:ring-black/20"
                autoComplete="off"
              />
              <svg
                className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-black/40"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
            </form>
          </div>
          <div className="overflow-y-auto max-h-[calc(80vh-120px)]">
            {firstTwelveItems && firstTwelveItems.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
                {firstTwelveItems.map((prod) => (
                  <div
                    key={prod._id}
                    className="overflow-hidden border border-black/10 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <div className="flex flex-row-reverse">
                      <div className="w-1/3 shrink-0">
                        <Link
                          onClick={() => handleSearchClose()}
                          href={`/product/${prod._id}`}
                        >
                          <Image
                            src={prod.displayImage || prod.images?.[0] || '/placeholder-watch.jpg'}
                            alt={prod.name}
                            width={120}
                            height={120}
                            quality={100}
                            className="h-full w-full object-cover"
                          />
                        </Link>
                      </div>
                      <div className="w-2/3 flex flex-col justify-between p-4 text-right">
                        <div className=" flex flex-col">
                          <Link
                            onClick={() => handleSearchClose()}
                            href={`/product/${prod._id}`}
                          >
                            <h3 className="mb-1 text-lg font-semibold text-black">{prod.name}</h3>
                          </Link>
                          <p className="mb-2 text-sm text-black/60">{prod.brand}</p>
                          {/* <div className="mb-2 flex items-center justify-end gap-1 text-sm text-black/60">
                          <span>{prod.averageRating.toFixed(1)}</span>
                          <Star className="h-4 w-4 fill-current text-black/60" />
                          <span>({prod.numReviews} reviews)</span>
                        </div> */}
                          <div className="flex items-center gap-4">
                            <span className="text-lg font-bold text-black">
                              {formatToFa(prod.price)}
                            </span>
                            <span className="text-md text-black/40 line-through">
                              {formatToFa(prod.originalPrice)}
                            </span>
                          </div>
                          {/* <p className="mt-1 text-xs text-black/50">
                          {prod.movement} | {prod.casematerial} | {prod.glass}
                        </p> */}
                        </div>

                        <Link
                          onClick={() => handleSearchClose()}
                          href={`/product/${prod._id}`}
                          className="mt-3 flex flex-row-reverse justify-end items-center gap-1 text-sm font-semibold text-black/80 transition-colors duration-300 hover:text-black"
                        >
                          <span>جزئیات بیشتر</span>
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-black/50">هیچ نتیجه‌ای پیدا نشد</div>
            )}
          </div>
          {firstTwelveItems && resultArr.length > 12 && (
            <div className="flex justify-center border-t border-black/10 bg-white p-4">
              <Button
                asChild
                className="rounded-full bg-black px-6 py-2 text-white transition-colors duration-300 hover:bg-black/80"
              >
                <Link href={`/searchedProducts/${searchTerm?.search}`}>مشاهده همه نتایج</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    )
  )
}

export default SearchDrawer
