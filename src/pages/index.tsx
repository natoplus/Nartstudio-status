import Head from 'next/head'
import Link from 'next/link'
import type { GetServerSideProps } from 'next'
import OperationsMeter from '../components/OperationsMeter'
import SiteLayout from '../components/SiteLayout'
import { monitoredServices } from '../lib/systems'
import {
  getOverallState,
  getServiceStateLabel,
  getStatusSnapshot,
  type StatusSnapshot,
} from '../lib/uptimerobot'

type Props = { snapshot: StatusSnapshot }

export const getServerSideProps: GetServerSideProps<Props> = async ({ res }) => {
  res.setHeader('Cache-Control', 'public, s-maxage=60')
  return { props: { snapshot: await getStatusSnapshot() } }
}

export default function StatusHome({ snapshot }: Props) {
  const overallState = getOverallState(snapshot)
  const statusLabel = {
    'not-configured': 'MONITORING NOT CONFIGURED',
    unavailable: 'MONITORING DATA UNAVAILABLE',
    operational: 'ALL MONITORED SYSTEMS OPERATIONAL',
    disruption: 'SERVICE DISRUPTION DETECTED',
    partial: 'MONITORING COVERAGE INCOMPLETE',
  }[overallState]
  const panelTitle = {
    'not-configured': 'Monitoring setup is pending.',
    unavailable: 'Status data is temporarily unavailable.',
    operational: 'All monitored systems are operational.',
    disruption: 'One or more systems need attention.',
    partial: 'Monitoring is active, but coverage is incomplete.',
  }[overallState]
  const panelTag = snapshot.configured && snapshot.providerAvailable
    ? 'UPTIME CHECKS'
    : snapshot.configured ? 'DATA UNAVAILABLE' : 'NO LIVE DATA'
  const description = !snapshot.configured
    ? 'This page does not yet have a monitoring provider connected. No availability or incident state is being reported.'
    : !snapshot.providerAvailable
      ? 'We could not retrieve the monitoring provider’s latest data. Service health is unknown until the feed is available again.'
      : 'Status is based on external uptime checks. New checks run every five minutes, so changes may take a short time to appear.'
  const calloutTitle = snapshot.configured
    ? <>Status from<br />independent checks.</>
    : <>Checks will appear<br />when they are real.</>
  const calloutCopy = snapshot.configured
    ? 'UptimeRobot checks the public sites independently of this status page and sends alerts to the configured contact.'
    : 'Create the monitors and connect a read-only API key before this page can publish live results.'

  return <SiteLayout><Head><title>Nartstudio Status | Service availability</title><meta name="description" content="Current availability for Nartstudio ecosystem websites, powered by external uptime monitoring." /></Head>
    <main id="main-content" className="status-main">
      <section className={`hero hero-${overallState}`}>
        <div className="hero-copy">
          <p className="eyebrow"><span /> NARTSTUDIO / SERVICE INFORMATION</p>
          <div className={`status-label status-label-${overallState}`}><i aria-hidden="true" /> {statusLabel}</div>
          <h1>Visibility<br />before <em>assumptions.</em></h1>
          <p className="lede">{description}</p>
          <div className="hero-actions"><Link className="button-primary" href="/systems">Systems in scope <span aria-hidden="true">↗</span></Link><Link className="text-link" href="/incidents">Incident information</Link></div>
        </div>
        <aside className="hero-visual" aria-label="Nartstudio ecosystem service overview">
          <div className="hero-visual-top"><span>NETWORK / 01</span><span>ECOSYSTEM STATUS</span></div>
          <span className="hero-visual-index" aria-hidden="true">01</span>
          <div className="status-art"><img src="/signal-art.svg" alt="" /><span>{snapshot.checkedAt && snapshot.providerAvailable ? `EXTERNAL CHECKS / UPDATED ${new Date(snapshot.checkedAt).toISOString().slice(11, 16)} UTC` : 'ILLUSTRATIVE SIGNAL / NO LIVE SERVICE DATA'}</span></div>
          <div className="hero-visual-bottom">
            <span>MONITORING STATE</span>
            <strong><i aria-hidden="true" />{statusLabel}</strong>
          </div>
        </aside>
      </section>
      <section className="status-panel">
        <div className="panel-heading"><div><p className="eyebrow">SERVICE REGISTER</p><h2>{panelTitle}</h2></div><span>{panelTag}</span></div>
        <p className="panel-note">{description}</p>
        <OperationsMeter snapshot={snapshot} />
        <div className="system-list">{monitoredServices.slice(0, 5).map((system, index) => {
          const state = snapshot.services[system.id]?.state ?? 'not-monitored'
          return <div className="system-row" key={system.id}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <div><strong>{system.name}</strong><small>{system.purpose}</small></div>
            <b className={`service-state service-state-${state}`}>{getServiceStateLabel(state)}</b>
            <a href={system.href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${system.name} website in a new tab`}>Visit ↗</a>
          </div>
        })}</div>
        {snapshot.checkedAt && snapshot.providerAvailable && <p className="last-checked">Status feed refreshed {new Date(snapshot.checkedAt).toISOString().slice(11, 16)} UTC</p>}
        <Link className="panel-link" href="/systems">See all services and monitoring scope <span aria-hidden="true">↗</span></Link>
      </section>
      <section className="setup-callout"><div><p className="eyebrow">{snapshot.configured ? 'INDEPENDENT MONITORING / FIVE-MINUTE CHECKS' : 'HONEST STATUS / NO SYNTHETIC UPTIME'}</p><h2>{calloutTitle}</h2><p>{calloutCopy}</p></div><Link href="/systems">{snapshot.configured ? 'Review all systems' : 'Review setup details'} <span aria-hidden="true">↗</span></Link></section>
    </main>
  </SiteLayout>
}
