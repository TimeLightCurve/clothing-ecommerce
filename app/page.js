'use client'
// import FeaturedProduct from "@/components/HomepageComponents/FeaturedProduct";
import HeroSection from '@/components/HomepageComponents/HeroSection'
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
    <div className="flex w-full flex-col overflow-x-hidden bg-white">
      <div className="flex  w-full overflow-hidden">
        <HeroSection />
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
