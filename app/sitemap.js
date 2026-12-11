import { absoluteUrl, seo } from '@/seo.config'

// Served at /sitemap.xml
export default function sitemap() {
  const lastModified = new Date()
  return seo.pages.map((p) => ({
    url: absoluteUrl(p.path),
    lastModified,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
    images: p.path === '/' ? [absoluteUrl(seo.ogImage.path), absoluteUrl(seo.personImage)] : undefined,
  }))
}
