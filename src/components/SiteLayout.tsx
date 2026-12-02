import Head from 'next/head'
import Link from 'next/link'
import type { ReactNode } from 'react'
import ParallaxAtmosphere from './ParallaxAtmosphere'

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <div className="status-site"><Head><link rel="icon" type="image/svg+xml" href="/brand-mark.svg" /></Head><ParallaxAtmosphere />
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header"><Link href="/" className="wordmark"><img src="/brand-mark.svg" alt="" />NARTSTUDIO <span>STATUS</span></Link><nav aria-label="Main navigation"><Link href="/">Overview</Link><Link href="/systems">Systems</Link><Link href="/incidents">Incidents</Link><a className="header-cta" href="https://nartstudio.com">Visit Nartstudio <span aria-hidden="true">↗</span></a></nav></header>
    {children}
    <footer className="site-footer"><p>STATUS INFORMATION / NARTSTUDIO ECOSYSTEM</p><p><a href="https://nartstudio.com">Nartstudio ↗</a> <a href="mailto:hello@nartstudio.com?subject=Website%20availability">Report a website issue ↗</a></p></footer>
  </div>
}
