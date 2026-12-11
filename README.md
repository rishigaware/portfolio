# Rishi Gaware – Developer Portfolio

Next.js (App Router) + React + Tailwind CSS v4 + Motion + Lenis + Three.js. SEO is set up for the names
**Rishi Gaware / Rushikesh Gaware / Rishi Patil / Rushikesh Patil**.

The whole page is pre-rendered to static HTML at build time, so search engines read every section without running JavaScript.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
```

## Build
```bash
npm run build      # production build in .next/
npm run start      # serve the production build locally
```

## Project layout
- `app/layout.jsx`: `<head>` metadata, Open Graph, JSON-LD structured data, font
- `app/page.jsx`: the home page (renders `src/App.jsx`)
- `app/sitemap.js`, `app/robots.js`, `app/manifest.js`: generate `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`
- `src/components/`: page sections (client components)
- `seo.config.js`: every SEO setting (see below)

## Edit your content
- Everything (name, email, links, projects, jobs, skills, FAQ…) is in `src/data/projects.js`. **All of it is placeholder text.**
- The `site` object at the top controls your name, role, email, GitHub, LinkedIn and resume link.
- Reorder or remove sections in `src/App.jsx`.
- The contact form is not connected to a backend yet (see the TODO in `src/components/Contact.jsx`). Formspree or EmailJS are quick options.

## SEO: one file to edit
Everything search engines see comes from **`seo.config.js`**: domain, names, title, description,
social profiles, verification codes and the index/noindex switch. The files in `app/` read it to build the metadata,
JSON-LD, `robots.txt`, `sitemap.xml` and manifest. You never need to edit them for SEO.

**Changing the domain later** (e.g. to `https://rishigaware.com`):
1. In `seo.config.js` set `siteUrl: 'https://rishigaware.com'` (or set the `SITE_URL` env var in Vercel), and redeploy.
2. In Vercel, add the new domain and set `rishigaware.vercel.app` to **redirect (308)** to it, so Google moves rankings over.
3. In Google Search Console, add the new domain as a property and submit `/sitemap.xml` again.

**Hide the site from Google:** set `indexable: false` in `seo.config.js`.

## SEO checklist (after each deploy / domain change)
1. **Google Search Console** (search.google.com/search-console): add the site, paste the HTML-tag code into
   `googleSiteVerification` in `seo.config.js`, redeploy, verify, then submit `sitemap.xml` and use **URL Inspection → Request indexing**.
2. **Bing Webmaster Tools**: same, with `bingSiteVerification`.
3. **Add your profiles** (LinkedIn, X, etc.) to `sameAs` in `seo.config.js`.
4. **Link to the site** from your GitHub profile, GitHub README, LinkedIn, resume and other profiles. Backlinks matter more than any tag.
5. Check the share preview (LinkedIn Post Inspector, or opengraph.xyz). The share image is `public/og-image.png` (1200×630).
6. Run Lighthouse in Chrome DevTools and aim for 90+ on SEO.

## What is included for SEO
- Server-rendered static HTML for the whole page (the main reason for Next.js)
- Title, description, keywords, canonical URL, hreflang, robots and googlebot directives
- Open Graph (profile) and Twitter large-image cards with absolute image URLs
- JSON-LD structured data: Person (with all alternate names, location, skills, profiles), WebSite and ProfilePage
- Generated `robots.txt`, `sitemap.xml` (with images) and web manifest
- Self-hosted Space Grotesk font through `next/font` (no layout shift, no external font request)
- One `<h1>` with the name and role, a logical heading structure, alt text and ARIA labels
- The 3D scene loads only in the browser, after first paint, to keep the page fast
- Custom 404 page marked noindex

## Deploy
Vercel detects Next.js automatically (`vercel.json` also sets `"framework": "nextjs"`).
If the Vercel project was set up for Vite, open **Project Settings → Build and Deployment**, set Framework Preset to
**Next.js** and clear any custom Output Directory (`dist`).
