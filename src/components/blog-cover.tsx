import { useState } from 'react';
import Image from './image';

// Match the archive grid and Reader's stacked/split header. Lazy cards can
// use their measured width, including in the narrower related articles list.
const sizes = {
  lead: '(max-width: 800px) calc(100vw - 40px), (max-width: 1080px) 39.6vw, min(38.28vw, 528px)',
  card: '(max-width: 800px) calc(100vw - 40px), (max-width: 1080px) 23.4vw, min(22.62vw, 312px)',
  article: '(max-width: 640px) 90vw, (max-width: 980px) min(100vw - 64px, 760px), min(46.6vw - 30px, 508px)',
  share: '160px',
};

type BlogCoverProps = {
  src: string;
  variant: keyof typeof sizes;
  alt?: string;
  eager?: boolean;
};

export default function BlogCover({ src, variant, alt = '', eager = false }: BlogCoverProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const priority = variant === 'article' || variant === 'lead';
  const lazy = !priority && !eager;
  return (
    <Image
      ref={image => {
        // A preloaded cover can fail before React attaches the error handler.
        if (image?.complete && image.currentSrc && !image.naturalWidth) setFailedSrc(src);
      }}
      className={variant === 'article' ? 'story-cover' : undefined}
      src={src}
      alt={alt}
      width={1200}
      height={655}
      quality={{ level: 90, slowConnection: 75 }}
      imageFormat="webp"
      sizes={lazy ? `auto, ${sizes[variant]}` : sizes[variant]}
      priority={priority}
      loading={lazy ? 'lazy' : 'eager'}
      unoptimized={failedSrc === src}
      onError={() => setFailedSrc(src)}
    />
  );
}
