import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'

const HeroFeature = ({ src, alt, width, height, imageClassName, captionClassName }) => {
  return (
    <div className="group flex flex-col w-full ">
      <div className="flex w-full">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          className={`w-full ${imageClassName} group-hover:grayscale-[70%] transition-all`}
        />
      </div>
      <div
        className={`relative  flex font-nian font-bold text-3xl w-full h-fit justify-between px-4 py-2 overflow-hidden transition-colors duration-700 group-hover:text-white ${captionClassName}  duration-200`}
      >
        <div className="absolute inset-0 bg-black origin-right scale-x-0 transition-transform duration-700 ease-in-out pointer-events-none group-hover:scale-x-100" />
        <div className="relative z-10 flex w-full items-center justify-between">
          <h3>فستویال زمستانه</h3>
          <ArrowLeft size={32} />
        </div>
      </div>
    </div>
  )
}

const WatchHero = () => {
  // const videoRef = useRef(null)

  // useEffect(() => {
  //   const video = videoRef.current
  //   const attemptPlay = () => {
  //     video.play().catch((error) => {
  //       console.log('autoplay was prevented', error)
  //     })
  //   }
  //   if (video) {
  //     video.addEventListener('loadeddata', attemptPlay)
  //     document.addEventListener('touchstart', attemptPlay)
  //     document.addEventListener('click', attemptPlay)
  //   }
  //   return () => {
  //     if (video) {
  //       video.removeEventListener('loadeddata', attemptPlay)
  //       document.removeEventListener('touchstart', attemptPlay)
  //       document.removeEventListener('click', attemptPlay)
  //     }
  //   }
  // }, [])

  return (
    <div className="flex flex-col sm:h-[55rem] h-[230vh] w-full cursor-pointer shrink-0 ">
      {/* <video
        ref={videoRef}
        loop
        autoPlay
        muted
        playsInline
        preload="auto"
        className="absolute z-0 w-full h-full object-cover"
        poster={exVoto}
      >
        <source
          src="https://res.cloudinary.com/dzmxeibky/video/upload/v1730078952/ex-voto_rfuzrs.mp4"
          type="video/mp4"
        />
        Your browser does not support the video tag.
      </video> */}
      <div className="flex flex-col w-full h-[100vh]">
        <HeroFeature
          src="/big/clothing-styles-around-the-world.jpg"
          alt="Hero Image"
          width={1920}
          height={1080}
          imageClassName="object-cover object-top  h-[87vh]"
        />
      </div>

      <div className="flex flex-row w-full h-[130vh]">
        <div className="flex flex-col w-full h-full">
          <HeroFeature
            src="/big/MF05262P02-men-startpage-wk11.jpg"
            alt="Hero Image"
            width={960}
            height={1080}
            imageClassName="object-cover object-top h-[117vh]"
            captionClassName="px-8"
          />
        </div>

        <div className="flex flex-col w-full h-full">
          <HeroFeature
            src="/big/MF15262P01-Startpage-wk10.jpg"
            alt="Hero Image"
            width={960}
            height={1080}
            imageClassName="object-cover object-top h-[117vh]"
            captionClassName="px-8"
          />
        </div>
      </div>

      {/* Overlay */}
      {/* <div className="absolute z-10 inset-0 px-2 sm:px-0  h-[50vh] bg-opacity-50 flex flex-col items-center justify-center text-white">
        <motion.h1
          className="text-4xl md:text-6xl font-bold mb-4 text-center"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Timeless Elegance on Your Wrist
        </motion.h1>
        <motion.p
          className="text-xl md:text-2xl text-center max-w-2xl"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Discover our exquisite collection of watches that blend style, precision, and
          craftsmanship.
        </motion.p>
        <motion.p
          className="mb-8 text-sm"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          Video Credit: Rolex Youtube - Submariner
        </motion.p>
        <motion.div
          className="flex space-x-4"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <Link href="/products/brand/rolex">
            <button className="bg-white text-black px-6 py-3 rounded-full font-semibold hover:bg-gray-200 transition duration-300">
              Shop Now
            </button>
          </Link>
          <Link href="/products/brand/rolex">
            <button className="bg-transparent border-2 border-white px-6 py-3 rounded-full font-semibold hover:bg-white hover:text-black transition duration-300">
              View All Watches
            </button>
          </Link>
        </motion.div>
      </div> */}
    </div>
  )
}

export default WatchHero
