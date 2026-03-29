import Image from 'next/image'

export default function BlogPostContent({ blocks }) {
  return blocks.map((block, index) => {
    switch (block.type) {
      case 'paragraph':
        return (
          <p
            key={`${block.type}-${index}`}
            className="text-base leading-9 text-black/75 md:text-lg"
          >
            {block.text}
          </p>
        )

      case 'subheading':
        return (
          <h2
            key={`${block.type}-${index}`}
            className="text-2xl font-black text-black md:text-3xl"
          >
            {block.text}
          </h2>
        )

      case 'image':
        return (
          <figure
            key={`${block.type}-${index}`}
            className="space-y-3"
          >
            <Image
              src={block.imageUrl}
              alt={block.alt || 'تصویر مقاله'}
              width={900}
              height={640}
              className="w-full object-cover"
            />
            {block.caption ? (
              <figcaption className="text-sm leading-7 text-black/45">{block.caption}</figcaption>
            ) : null}
          </figure>
        )

      case 'list':
        return (
          <ul
            key={`${block.type}-${index}`}
            className="space-y-3 border-r-2 border-black/10 pr-5 text-base leading-8 text-black/75 md:text-lg"
          >
            {block.items.map((item, itemIndex) => (
              <li key={`${block.type}-${index}-${itemIndex}`}>{item}</li>
            ))}
          </ul>
        )

      default:
        return null
    }
  })
}
