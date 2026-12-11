import { seo } from '@/seo.config'

// Served at /manifest.webmanifest
export default function manifest() {
  return {
    name: seo.title,
    short_name: seo.alternateNames[0],
    description: seo.description,
    start_url: '/',
    display: 'standalone',
    background_color: seo.themeColor,
    theme_color: seo.themeColor,
    icons: [
      { src: '/RG-logo.png', sizes: '432x341', type: 'image/png' },
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  }
}
