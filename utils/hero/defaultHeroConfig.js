export const HERO_SECTION_SLOTS = ['primary', 'secondaryLeft', 'secondaryRight']

export const DEFAULT_HERO_SECTIONS = [
  {
    slot: 'primary',
    imageUrl: '/big/422fc9c2f6209296f61f100e53d95f95.jpg',
    linkTitle: 'فستیویال زمستانه',
    eventName: 'فستیویال زمستانه',
    titleLines: ['کالکشن 2026', 'اوتیس', 'در انتظار شماست'],
  },
  {
    slot: 'secondaryLeft',
    imageUrl: '/big/MF05262P02-men-startpage-wk11.jpg',
    linkTitle: 'فستیویال زمستانه',
    eventName: 'فستیویال زمستانه',
    titleLines: [],
  },
  {
    slot: 'secondaryRight',
    imageUrl: '/big/MF15262P01-Startpage-wk10.jpg',
    linkTitle: 'فستیویال زمستانه',
    eventName: 'فستیویال زمستانه',
    titleLines: [],
  },
]

export function normalizeHeroSections(sections = []) {
  const sectionMap = new Map(
    Array.isArray(sections)
      ? sections
          .filter((section) => HERO_SECTION_SLOTS.includes(section?.slot))
          .map((section) => [section.slot, section])
      : [],
  )

  return DEFAULT_HERO_SECTIONS.map((defaultSection) => {
    const incomingSection = sectionMap.get(defaultSection.slot) || {}

    return {
      slot: defaultSection.slot,
      imageUrl: incomingSection.imageUrl?.trim() || defaultSection.imageUrl,
      linkTitle: incomingSection.linkTitle?.trim() || defaultSection.linkTitle,
      eventName: incomingSection.eventName?.trim() || defaultSection.eventName,
      titleLines: Array.isArray(incomingSection.titleLines)
        ? incomingSection.titleLines.map((item) => item?.trim()).filter(Boolean)
        : defaultSection.titleLines,
    }
  })
}
