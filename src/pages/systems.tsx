import Head from 'next/head'
import Link from 'next/link'
import type { GetServerSideProps } from 'next'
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

export default function Systems({ snapshot }: Props) {
  const groups = [...new Set(monitoredServices.map(system => system.group))]
  const overallState = getOverallState(snapshot)
  const lead = !snapshot.configured
    ? 'No monitoring provider is connected yet. Every service remains unverified on this page.'
    : !snapshot.providerAvailable
      ? 'The monitoring provider could not be reached. Current service health is unknown.'
      : 'Current states come from external HTTP checks with a five-minute interval.'

  return <SiteLayout><Head><title>Systems | Nartstudio Status</title><meta name="description" content="Current health and monitoring coverage for Nartstudio ecosystem websites." /></Head>
    <main id="main-content" className="content-page">
      <p className="eyebrow"><Link href="/">STATUS</Link> / SYSTEMS IN SCOPE</p>
      <h1>Know what is<br /><em>being checked.</em></h1>
      <p className="lede">{lead}</p>
      <div className={`setup-warning setup-warning-${overallState}`}>
        <strong>{snapshot.configured && snapshot.providerAvailable ? 'External monitoring feed connected.' : snapshot.configured ? 'Monitoring data is unavailable.' : 'No live health checks are configured.'}</strong>
        <p>{snapshot.configured && snapshot.providerAvailable
          ? 'A service not listed as monitored may not yet have a matching monitor in UptimeRobot.'
          : 'Service availability, latency, uptime history and incident alerts cannot be confirmed until monitoring is connected.'}</p>
      </div>
      {groups.map(group => <section className="systems-group" key={group}>
        <div className="group-heading"><p className="eyebrow">{group.toUpperCase()}</p><span>{snapshot.configured && snapshot.providerAvailable ? 'EXTERNAL CHECKS' : 'MONITORING SETUP REQUIRED'}</span></div>
        {monitoredServices.filter(system => system.group === group).map(system => {
          const state = snapshot.services[system.id]?.state ?? 'not-monitored'
          return <article className="system-detail" key={system.id}>
            <div><h2>{system.name}</h2><p>{system.purpose}</p><a href={system.href} target="_blank" rel="noopener noreferrer">Open website <span aria-hidden="true">↗</span></a></div>
            <span className={`service-state service-state-${state}`}>{getServiceStateLabel(state)}</span>
          </article>
        })}
      </section>)}
      <section className="requirements">
        <h2>{snapshot.configured ? 'Monitoring notes' : 'What is needed before activation?'}</h2>
        <ul>
          <li>UptimeRobot Free supports up to 50 monitors with five-minute checks; this inventory uses 11.</li>
          <li>Only the read-only API key belongs in the status project’s server-side Vercel environment.</li>
          <li>Configure an email alert contact in UptimeRobot; notifications are sent by the monitor provider.</li>
          <li>A provider outage or missing monitor is reported as unknown/not monitored, never as operational.</li>
        </ul>
        {snapshot.checkedAt && snapshot.providerAvailable && <p className="last-checked">Status feed refreshed {new Date(snapshot.checkedAt).toISOString().slice(11, 16)} UTC</p>}
      </section>
    </main>
  </SiteLayout>
}
