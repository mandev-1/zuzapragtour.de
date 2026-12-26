import React from 'react';

/**
 * Hero photo of the desktop homepage (Home). Fetches nothing below 900px,
 * where Home is hidden. Responsive AVIF/WebP variants live in /images/hero;
 * the originals stay as sources.
 */
export default function HomeHeroPicture({ alt }: { alt: string }) {
  return (
    <picture>
      <source media="(max-width: 899px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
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
        className="absolute inset-0 h-full w-full animate-kenburns object-cover [object-position:center_42%] motion-reduce:animate-none"
        fetchPriority="high"
      />
    </picture>
  );
}
