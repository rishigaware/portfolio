// ─────────────────────────────────────────────────────────────────────────────
// SEO — single source of truth.
//
// Changing domain later? Edit ONLY `siteUrl` below (or set the SITE_URL
// environment variable in Vercel), then redeploy. The canonical URL, Open Graph
// tags, structured data, robots.txt, sitemap.xml and manifest all use it.
// ─────────────────────────────────────────────────────────────────────────────

export const seo = {
  // Live domain, no trailing slash. The SITE_URL env var overrides it.
  siteUrl: 'https://rishigaware.vercel.app',

  // Set to false to hide the whole site from search engines (noindex).
  indexable: true,

  // Legal / primary name, plus every name people may type into Google.
  name: 'Rushikesh Gaware',
  alternateNames: ['Rishi Gaware', 'Rushikesh Patil', 'Rishi Patil', 'Rushi Gaware'],

  jobTitle: 'Full Stack Developer',
  location: { city: 'Ahmedabad', region: 'Gujarat', country: 'IN' },

  // ~50–60 characters is what Google shows for a title.
  title: 'Rishi Gaware (Rushikesh Gaware) – Full Stack Developer',
  // ~150–160 characters is what Google shows for a description.
  description:
    'Rushikesh Gaware (Rishi Gaware), a Full Stack Developer in Ahmedabad with 3 years of experience in React, Node.js, workflow automation and GenAI apps.',

  keywords: [
    'Rishi Gaware',
    'Rushikesh Gaware',
    'Rishi Patil',
    'Rushikesh Patil',
    'Rishi Gaware portfolio',
    'Rushikesh Gaware developer',
    'Full Stack Developer Ahmedabad',
    'React developer',
    'Next.js developer',
    'Node.js developer',
  ],

  // Topics you want Google to associate with you (used in structured data).
  knowsAbout: ['Full Stack Development', 'React', 'Next.js', 'Node.js', 'JavaScript', 'Workflow Automation', 'Generative AI'],

  // Paths are relative to the site root (files in /public).
  ogImage: { path: '/og-image.png', width: 1200, height: 630, alt: 'Rishi Gaware – Full Stack Developer portfolio' },
  personImage: '/profile.png',

  // Public profiles that prove these names belong to you. Add LinkedIn, X, etc.
  // These are the strongest signal Google uses to connect your name to this site.
  sameAs: ['https://github.com/RishiGaware'],

  email: 'gawarerishi@gmail.com',

  // Paste the code from Google Search Console → "HTML tag" verification (content="…").
  googleSiteVerification: '',
  bingSiteVerification: '',

  themeColor: '#0a0a0a',

  // Pages listed in sitemap.xml. Add an entry here when you add a page.
  pages: [{ path: '/', changeFrequency: 'monthly', priority: 1 }],
}

// The domain in use, without a trailing slash.
export function siteUrl() {
  return (process.env.SITE_URL || seo.siteUrl).replace(/\/+$/, '')
}

// Absolute URL for a path on this site.
export function absoluteUrl(path = '/') {
  return path.startsWith('http') ? path : `${siteUrl()}${path}`
}
