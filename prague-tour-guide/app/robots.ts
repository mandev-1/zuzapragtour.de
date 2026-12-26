import type { MetadataRoute } from 'next';
import { BRAND } from '../src/brand';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/book', '/privacy', '/terms'] },
    sitemap: `${BRAND.domain}/sitemap.xml`,
  };
}
