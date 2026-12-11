import Link from 'next/link'

export const metadata = { title: 'Page not found', robots: { index: false } }

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-lime">404</p>
      <h1 className="text-4xl font-bold">Page not found</h1>
      <Link href="/" className="link-draw text-lime">Back to Rishi Gaware&apos;s portfolio</Link>
    </main>
  )
}
