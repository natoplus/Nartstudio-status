import Head from 'next/head'
import Link from 'next/link'
import type { GetServerSideProps } from 'next'
import SiteLayout from '../components/SiteLayout'
import { getStatusSnapshot, type StatusSnapshot } from '../lib/uptimerobot'

type Props = { snapshot: StatusSnapshot }

export const getServerSideProps: GetServerSideProps<Props> = async ({ res }) => {
  res.setHeader('Cache-Control', 'public, s-maxage=60')
  return { props: { snapshot: await getStatusSnapshot(true) } }
}

export default function Incidents({ snapshot }: Props) {
  const isConnected = snapshot.configured && snapshot.providerAvailable
  const hasIncidents = snapshot.incidents !== null && snapshot.incidents.length > 0

  return <SiteLayout><Head><title>Incident information | Nartstudio Status</title><meta name="description" content="Current incident information for Nartstudio ecosystem websites." /></Head>
    <main id="main-content" className="content-page incidents-page">
      <p className="eyebrow"><Link href="/">STATUS</Link> / INCIDENT INFORMATION</p>
      <h1>Incident updates,<br /><em>when connected.</em></h1>
      <p className="lede">{!snapshot.configured
        ? 'No monitoring provider is connected, so this page cannot confirm whether an incident is active.'
        : !snapshot.providerAvailable
          ? 'The monitoring provider could not be reached. Current incident information is unknown.'
          : snapshot.incidents === null
            ? 'Service health is available, but the incident feed could not be retrieved.'
            : hasIncidents
              ? 'The monitoring provider is reporting the following active incidents.'
              : 'The monitoring provider reports no active incidents at this time.'}</p>
      <section className={`incident-state${hasIncidents ? ' incident-state-active' : ''}`}>
        <span className="incident-icon" aria-hidden="true">{hasIncidents ? '!' : 'i'}</span>
        <div>
          <p className="eyebrow">{isConnected ? 'UPTIMEROBOT INCIDENT FEED' : 'REPORTING STATUS'}</p>
          <h2>{!snapshot.configured
            ? 'Incident history unavailable'
            : !snapshot.providerAvailable || snapshot.incidents === null
              ? 'Incident feed unavailable'
              : hasIncidents ? `${snapshot.incidents.length} active incident${snapshot.incidents.length === 1 ? '' : 's'}`
                : 'No active incidents reported'}</h2>
          {hasIncidents
            ? <div className="incident-list">{snapshot.incidents?.map(incident => <article className="incident-item" key={incident.id}>
                <h3>{incident.serviceName}</h3>
                <p>{incident.reason}</p>
                {incident.startedAt && <time dateTime={incident.startedAt}>Started {new Date(incident.startedAt).toISOString().replace('T', ' ').slice(0, 16)} UTC</time>}
              </article>)}</div>
            : <p>{!snapshot.configured
              ? 'Monitoring and incident reporting are not configured. This is not a statement that all services are operating normally.'
              : !snapshot.providerAvailable || snapshot.incidents === null
                ? 'We cannot confirm incident state until the monitoring feed is available again.'
                : 'Active incidents reported by UptimeRobot will appear here. This does not include incidents outside the monitored services.'}</p>}
        </div>
      </section>
      <section className="incident-help"><h2>Having trouble with a service?</h2><p>Contact the affected website using its own support options, or email the studio about a website availability concern.</p><a className="button-primary" href="mailto:hello@nartstudio.com?subject=Website%20availability%20concern">Email Nartstudio <span aria-hidden="true">↗</span></a></section>
      <Link className="text-link" href="/systems">Review systems in scope <span aria-hidden="true">↗</span></Link>
    </main>
  </SiteLayout>
}
