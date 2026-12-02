import { monitoredServices } from '../lib/systems'
import type { ServiceState, StatusSnapshot } from '../lib/uptimerobot'

type Props = { snapshot: StatusSnapshot }

const stateColors: Record<ServiceState, string> = {
  up: '#a7f3c0',
  down: '#ff657a',
  paused: '#e8bd78',
  checking: '#e8bd78',
  'not-monitored': '#5e5e69',
  unknown: '#9690a1',
}

export default function OperationsMeter({ snapshot }: Props) {
  const states = monitoredServices.map(service => ({
    service,
    state: snapshot.services[service.id]?.state ?? 'not-monitored',
  }))
  const operationalCount = states.filter(({ state }) => state === 'up').length
  const checkedCount = snapshot.configured && snapshot.providerAvailable
    ? states.filter(({ state }) => state === 'up' || state === 'down').length
    : 0
  const awaitingCount = states.filter(({ state }) => state === 'checking' || state === 'paused').length
  const unverifiedCount = states.length - checkedCount - awaitingCount

  return <section className="operations-meter" aria-labelledby="operations-meter-title">
    <div className="operations-meter-heading">
      <div>
        <p className="eyebrow">LIVE SERVICE SCALE</p>
        <h2 id="operations-meter-title">Operations meter</h2>
      </div>
      <p className="operations-meter-count"><strong>{operationalCount}</strong><span> / {states.length} operational</span></p>
    </div>
    <svg
      className="operations-meter-svg"
      viewBox={`0 0 ${states.length * 38} 58`}
      role="img"
      aria-label={`Operations meter: ${operationalCount} of ${states.length} sites operational. ${states.map(({ service, state }) => `${service.name}: ${state.replace('-', ' ')}`).join('; ')}.`}
    >
      <line x1="0" y1="43" x2={states.length * 38 - 8} y2="43" className="meter-baseline" />
      {states.map(({ service, state }, index) => {
        const height = state === 'up' ? 30
          : state === 'down' ? 10
            : state === 'checking' ? 20
              : state === 'paused' ? 14
                : 8
        const x = index * 38 + 3
        return <g key={service.id}>
          <title>{`${service.name}: ${state.replace('-', ' ')}`}</title>
          <rect
            x={x}
            y={43 - height}
            width="25"
            height={height}
            rx="4"
            fill={stateColors[state]}
            className={`meter-bar meter-bar-${state}`}
          />
        </g>
      })}
    </svg>
    <div className="operations-meter-scale" aria-hidden="true"><span>0</span><span>{states.length} sites</span></div>
    <div className="operations-meter-legend">
      <span><i className="meter-legend-up" />Operational <b>{operationalCount}</b></span>
      <span><i className="meter-legend-down" />Disrupted <b>{states.filter(({ state }) => state === 'down').length}</b></span>
      <span><i className="meter-legend-awaiting" />Awaiting <b>{awaitingCount}</b></span>
      <span><i className="meter-legend-pending" />Unverified <b>{unverifiedCount}</b></span>
    </div>
  </section>
}
