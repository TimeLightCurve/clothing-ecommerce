'use client'
// import FeaturedProduct from "@/components/HomepageComponents/FeaturedProduct";
import HeroVideo from '@/components/HomepageComponents/HeroVideo'
import NewInSection from '@/components/HomepageComponents/NewInSection'
// import BestSellingWatches from "@/components/HomepageComponents/BestSelling";
// import GallerySlider from "@/components/HomepageComponents/GallerySlider";
// import WatchOfTheMonth from "@/components/HomepageComponents/WatchOfTheMonth";
// import WatchReviewSlider from "@/components/HomepageComponents/WatchReviewSlider";
// import NewsletterComponent from "@/components/HomepageComponents/NewsletterComponent";
import { useSession } from 'next-auth/react'

export default function Home() {
  const { data: session } = useSession()
  return (
    <div className="flex flex-col w-full  bg-white shrink-0">
      <div className=" flex w-screen h-[230vh]">
        <HeroVideo />
      </div>
      <NewInSection />
      {/* <BestSellingWatches />
      <FeaturedProduct />
      <GallerySlider />
      <WatchOfTheMonth />
      <WatchReviewSlider />
      <NewsletterComponent /> */}
    </div>
  )
}
