import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useState } from 'react'
import Link from 'next/link'

const containerVariants = {
  rest: {},
  hover: {},
}

const overlayVariants = {
  rest: { opacity: 0, y: 20, scale: 0.98 },
  hover: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: 'easeOut',
    },
  },
}

const HeroFeature = ({
  src,
  alt,
  width,
  height,
  imageClassName,
  captionClassName,
  children,
  buttonText,
  href
}) => {

  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div
      className="group flex flex-col w-full h-full"
      variants={containerVariants}
      initial="rest"
      animate="rest"
      whileHover="hover"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}

    >
      <Link href={href || '/products'} className='flex flex-col w-full h-full'>
        <div className="relative flex w-full h-[94%]">
          <Image
            src={src}
            alt={alt}
            // width={width}
            // height={height}
            fill
            className={`flex w-full h-full ${imageClassName}  group-hover:saturate-[0%] group-hover:contrast-[70%] transition-all duration-1000 ease-in-out`}
          />
          {children && (
            <motion.div
              className="absolute left-0 top-0 flex w-full h-full items-start justify-end p-24"
              variants={overlayVariants}
              initial="rest"
              animate={isHovered ? "hover" : "rest"}

            >
              {children}
            </motion.div>
          )}
        </div>
        <div
          className={`relative  flex font-nian font-bold text-3xl w-full h-16 md:h-[6%] justify-between overflow-hidden transition-colors duration-700 group-hover:text-white ${captionClassName}  duration-500`}
        >
          <div className="absolute inset-0 bg-black origin-right scale-x-0 transition-transform duration-700 ease-in-out pointer-events-none group-hover:scale-x-100" />
          <div className="relative z-10 flex w-full items-center justify-between">
            <h3>{buttonText}</h3>
            <ArrowLeft size={32} />
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

const HeroImages = () => {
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
    <div className="flex w-full h-full flex-col overflow-x-hidden cursor-pointer">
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
      <div className="flex h-[100vh] w-full flex-col ">
        <HeroFeature
          src="/big/422fc9c2f6209296f61f100e53d95f95.jpg"
          alt="Hero Image"
          width={1920}
          height={1080}
          imageClassName=" object-cover md:object-[20%_25%] object-[80%_50%]"
          captionClassName="px-2 md:px-8"
          buttonText="فستویال زمستانه"
          href="/products/events/فستویالزمستانه"
        >
          <div className="hidden md:flex flex-col text-8xl font-nian font-black text-left p-12 text-[#ffffff]">
            <span className=' flex bg-black w-fit p-6 '>کالکشن 2026</span>
            <span className=' flex bg-black w-fit p-6 -mr-24'>اوتیس</span>
            <span className=' flex bg-black w-fit p-6 mr-16'>در انتظار شماست</span>
          </div>
        </HeroFeature>
      </div>

      <div className="flex w-full flex-col md:flex-row h-[130vh] ">
        <div className="flex flex-col w-full md:w-1/2 h-full">
          <HeroFeature
            src="/big/MF05262P02-men-startpage-wk11.jpg"
            alt="Hero Image"
            width={960}
            height={1080}
            imageClassName="object-cover object-top"
            captionClassName="px-2 md:px-8"
            buttonText="فستویال زمستانه"
            href="/products/events/فستویالزمستانه"
          />
        </div>

        <div className="flex flex-col w-full md:w-1/2 h-full ">
          <HeroFeature
            src="/big/MF15262P01-Startpage-wk10.jpg"
            alt="Hero Image"
            width={960}
            height={1080}
            imageClassName="object-cover object-top "
            captionClassName="px-2 md:px-8"
            buttonText="فستویال زمستانه"
            href="/products/events/فستویالزمستانه"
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

export default HeroImages
