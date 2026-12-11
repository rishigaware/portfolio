import { Space_Grotesk } from 'next/font/google'

import { absoluteUrl, seo, siteUrl } from '@/seo.config'
import './globals.css'

// Self-hosted by Next.js: no request to Google Fonts, no layout shift.
const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  display: 'swap',
  variable: '--font-space-grotesk',
})

const [firstName] = seo.name.split(' ')
const lastName = seo.name.split(' ').slice(-1)[0]

const robots = seo.indexable
  ? {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    }
  : { index: false, follow: false, nocache: true }

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: seo.title, template: `%s | ${seo.alternateNames[0]}` },
  description: seo.description,
  applicationName: seo.alternateNames[0],
  authors: [{ name: seo.name, url: siteUrl() }],
  creator: seo.name,
  publisher: seo.name,
  keywords: seo.keywords,
  category: 'technology',
  alternates: { canonical: '/', languages: { en: '/', 'x-default': '/' } },
  robots,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/RG-logo.png', type: 'image/png' },
    ],
    apple: '/RG-logo.png',
  },
  openGraph: {
    type: 'profile',
    firstName,
    lastName,
    url: '/',
    siteName: seo.alternateNames[0],
    title: seo.title,
    description: seo.description,
    locale: 'en_IN',
    images: [{ url: seo.ogImage.path, width: seo.ogImage.width, height: seo.ogImage.height, alt: seo.ogImage.alt }],
  },
  twitter: {
    card: 'summary_large_image',
    title: seo.title,
    description: seo.description,
    images: [{ url: seo.ogImage.path, alt: seo.ogImage.alt }],
  },
  verification: {
    ...(seo.googleSiteVerification && { google: seo.googleSiteVerification }),
    ...(seo.bingSiteVerification && { other: { 'msvalidate.01': seo.bingSiteVerification } }),
  },
  formatDetection: { telephone: false, email: false, address: false },
}

export const viewport = {
  themeColor: seo.themeColor,
  colorScheme: 'dark',
}

// Structured data: tells Google who this site is about and every name they go by.
function jsonLd() {
  const home = absoluteUrl('/')
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${home}#person`,
        name: seo.name,
        alternateName: seo.alternateNames,
        givenName: firstName,
        familyName: lastName,
        jobTitle: seo.jobTitle,
        description: seo.description,
        url: home,
        image: absoluteUrl(seo.personImage),
        email: `mailto:${seo.email}`,
        knowsAbout: seo.knowsAbout,
        address: {
          '@type': 'PostalAddress',
          addressLocality: seo.location.city,
          addressRegion: seo.location.region,
          addressCountry: seo.location.country,
        },
        sameAs: seo.sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': `${home}#website`,
        url: home,
        name: seo.alternateNames[0],
        alternateName: [seo.name, ...seo.alternateNames.slice(1)],
        inLanguage: 'en',
        publisher: { '@id': `${home}#person` },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${home}#profilepage`,
        url: home,
        name: seo.title,
        isPartOf: { '@id': `${home}#website` },
        mainEntity: { '@id': `${home}#person` },
        primaryImageOfPage: absoluteUrl(seo.ogImage.path),
        inLanguage: 'en',
      },
    ],
  }
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={spaceGrotesk.variable}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, '\\u003c') }}
        />
        {children}
      </body>
    </html>
  )
}
