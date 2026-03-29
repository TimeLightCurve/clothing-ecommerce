'use client'

import { DEFAULT_HERO_SECTIONS } from '@/utils/hero/defaultHeroConfig'
import axios from 'axios'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'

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
  imageClassName,
  captionClassName,
  children,
  buttonText,
  href,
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
      <Link
        href={href || '/products'}
        className="flex flex-col w-full h-full"
      >
        <div className="relative flex w-full h-[94%]">
          <Image
            src={src}
            alt={alt}
            fill
            className={`flex w-full h-full ${imageClassName} group-hover:saturate-[0%] group-hover:contrast-[70%] transition-all duration-1000 ease-in-out`}
          />
          {children && (
            <motion.div
              className="absolute left-0 top-0 flex w-full h-full items-start justify-end p-24"
              variants={overlayVariants}
              initial="rest"
              animate={isHovered ? 'hover' : 'rest'}
            >
              {children}
            </motion.div>
          )}
        </div>
        <div
          className={`relative flex font-nian font-bold text-3xl w-full h-16 md:h-[6%] justify-between overflow-hidden transition-colors duration-700 group-hover:text-white ${captionClassName} duration-500`}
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
  const [sections, setSections] = useState(DEFAULT_HERO_SECTIONS)

  useEffect(() => {
    const fetchHeroSections = async () => {
      try {
        const response = await axios.get('/api/hero')
        if (Array.isArray(response.data?.sections) && response.data.sections.length > 0) {
          setSections(response.data.sections)
        }
      } catch (error) {
        console.error('Failed to load hero sections:', error)
      }
    }

    fetchHeroSections()
  }, [])

  const primarySection =
    sections.find((section) => section.slot === 'primary') || DEFAULT_HERO_SECTIONS[0]
  const secondaryLeftSection =
    sections.find((section) => section.slot === 'secondaryLeft') || DEFAULT_HERO_SECTIONS[1]
  const secondaryRightSection =
    sections.find((section) => section.slot === 'secondaryRight') || DEFAULT_HERO_SECTIONS[2]

  const createEventHref = (eventName) =>
    eventName?.trim()
      ? `/products/events/${encodeURIComponent(eventName.trim().toLowerCase())}`
      : '/products'

  const renderTitleLines = (titleLines) => {
    if (!Array.isArray(titleLines) || titleLines.length === 0) {
      return null
    }

    return (
      <div className="hidden md:flex flex-col items-end text-7xl xl:text-8xl font-nian font-black text-[#ffffff]">
        {titleLines.map((line, index) => (
          <span
            key={`${line}-${index}`}
            className={`flex w-fit bg-black px-6 py-4 ${ index % 2 === 1 ? ' self-start mr-40' : index === 0 ? ' ml-28' : ' mr-64' }`}
          >
            {line}
          </span>
        ))}
      </div>
    )
  }

  return (
    <div className="flex w-full h-full flex-col overflow-x-hidden cursor-pointer">
      <div className="flex h-[100vh] w-full flex-col ">
        <HeroFeature
          src={primarySection.imageUrl}
          alt={primarySection.linkTitle || 'Hero Image'}
          imageClassName=" object-cover md:object-[20%_25%] object-[80%_50%]"
          captionClassName="px-2 md:px-8"
          buttonText={primarySection.linkTitle}
          href={createEventHref(primarySection.eventName)}
        >
          {renderTitleLines(primarySection.titleLines)}
        </HeroFeature>
      </div>

      <div className="flex w-full flex-col md:flex-row h-[130vh] ">
        <div className="flex flex-col w-full md:w-1/2 h-full">
          <HeroFeature
            src={secondaryLeftSection.imageUrl}
            alt={secondaryLeftSection.linkTitle || 'Hero Image'}
            imageClassName="object-cover object-top"
            captionClassName="px-2 md:px-8"
            buttonText={secondaryLeftSection.linkTitle}
            href={createEventHref(secondaryLeftSection.eventName)}
          />
        </div>

        <div className="flex flex-col w-full md:w-1/2 h-full ">
          <HeroFeature
            src={secondaryRightSection.imageUrl}
            alt={secondaryRightSection.linkTitle || 'Hero Image'}
            imageClassName="object-cover object-top "
            captionClassName="px-2 md:px-8"
            buttonText={secondaryRightSection.linkTitle}
            href={createEventHref(secondaryRightSection.eventName)}
          />
        </div>
      </div>
    </div>
  )
}

export default HeroImages
