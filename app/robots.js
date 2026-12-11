import { absoluteUrl, seo, siteUrl } from '@/seo.config'

// Served at /robots.txt
export default function robots() {
  if (!seo.indexable) return { rules: { userAgent: '*', allow: '/' } } // pages carry noindex
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: absoluteUrl('/sitemap.xml'),
    host: siteUrl(),
  }
}
