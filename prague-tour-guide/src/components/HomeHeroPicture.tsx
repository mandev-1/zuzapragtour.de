import React from 'react';

export default function HomeHeroPicture({ alt }: { alt: string }) {
  return (
    <picture>
      <source
        type="image/avif"
        sizes="100vw"
        srcSet="/images/hero/prague-old-town-square-tourist-1280.avif 1280w, /images/hero/prague-old-town-square-tourist-1920.avif 1920w, /images/hero/prague-old-town-square-tourist-2560.avif 2560w"
      />
      <source
        type="image/webp"
        sizes="100vw"
        srcSet="/images/hero/prague-old-town-square-tourist-1280.webp 1280w, /images/hero/prague-old-town-square-tourist-1920.webp 1920w, /images/hero/prague-old-town-square-tourist-2560.webp 2560w"
      />
      <img
        src="/images/hero/prague-old-town-square-tourist-1920.webp"
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover object-bottom"
        fetchPriority="high"
      />
    </picture>
  );
}
