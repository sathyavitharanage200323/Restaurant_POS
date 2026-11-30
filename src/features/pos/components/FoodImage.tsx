import foodPlaceholder from '../../../assets/food-placeholder.svg'

interface FoodImageProps {
  src: string
  alt: string
  className?: string
}

export function FoodImage({ src, alt, className }: FoodImageProps) {
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading="lazy"
      onError={(event) => {
        const image = event.currentTarget
        if (image.dataset.fallbackApplied === 'true') return
        image.dataset.fallbackApplied = 'true'
        image.src = foodPlaceholder
      }}
    />
  )
}
