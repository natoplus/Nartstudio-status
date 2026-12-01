import { monitoredServices } from './systems'

export type ServiceState = 'up' | 'down' | 'paused' | 'checking' | 'not-monitored' | 'unknown'

export type ServiceHealth = {
  state: ServiceState
}

export type OpenIncident = {
  id: string
  serviceName: string
  reason: string
  startedAt: string | null
}

export type StatusSnapshot = {
  configured: boolean
  providerAvailable: boolean
  checkedAt: string | null
  services: Record<string, ServiceHealth>
  incidents: OpenIncident[] | null
}

export type OverallState = 'not-configured' | 'unavailable' | 'operational' | 'disruption' | 'partial'

type ProviderMonitor = {
  url: string | null
  status: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isMonitorList(value: unknown): value is { data: ProviderMonitor[] } {
  return isRecord(value)
    && Array.isArray(value.data)
    && value.data.every(monitor =>
      isRecord(monitor)
      && (typeof monitor.url === 'string' || monitor.url === null || monitor.url === undefined)
      && typeof monitor.status === 'string',
    )
}

function isIncidentList(value: unknown): value is { data: Record<string, unknown>[] } {
  return isRecord(value)
    && Array.isArray(value.data)
    && value.data.every(isRecord)
}

function normalizeUrl(value: string): string | null {
  try {
    const url = new URL(value)
    return `${url.protocol}//${url.host}${url.pathname.replace(/\/+$/, '')}`.toLowerCase()
  } catch {
    return null
  }
}

function mapProviderState(status: string): ServiceState {
  switch (status.toUpperCase()) {
    case 'UP':
      return 'up'
    case 'DOWN':
      return 'down'
    case 'PAUSED':
      return 'paused'
    case 'LOOKS_DOWN':
    case 'STARTED':
      return 'checking'
    default:
      return 'unknown'
  }
}

function emptyServices(state: ServiceState): Record<string, ServiceHealth> {
  return Object.fromEntries(monitoredServices.map(service => [service.id, { state }]))
}

async function fetchProviderJson(path: string, apiKey: string): Promise<unknown> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)

  try {
    const response = await fetch(`https://api.uptimerobot.com/v3${path}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`UptimeRobot request failed with HTTP ${response.status}`)
    }

    return await response.json()
  } finally {
    clearTimeout(timeout)
  }
}

async function fetchOpenIncidents(apiKey: string): Promise<OpenIncident[]> {
  const payload = await fetchProviderJson('/incidents?status=open&limit=50', apiKey)
  if (!isIncidentList(payload)) {
    throw new Error('UptimeRobot returned an invalid incidents response')
  }

  return payload.data.flatMap((incident, index) => {
    const monitor = isRecord(incident.monitor) ? incident.monitor : null
    if (!monitor) return []

    const startedAt = typeof incident.startedAt === 'string' ? incident.startedAt : null
    const serviceName = typeof monitor.friendlyName === 'string' ? monitor.friendlyName : 'Unidentified service'
    const reason = typeof incident.reason === 'string' ? incident.reason : 'Incident details are unavailable.'
    const id = typeof incident.id === 'string' ? incident.id : `${serviceName}-${index}`
    return [{
      id,
      serviceName,
      reason,
      startedAt,
    }]
  })
}

export async function getStatusSnapshot(includeIncidents = false): Promise<StatusSnapshot> {
  const apiKey = process.env.UPTIMEROBOT_API_KEY
  if (!apiKey) {
    return {
      configured: false,
      providerAvailable: false,
      checkedAt: null,
      services: emptyServices('not-monitored'),
      incidents: null,
    }
  }

  let monitors: ProviderMonitor[]
  try {
    const payload = await fetchProviderJson('/monitors?limit=50', apiKey)
    if (!isMonitorList(payload)) {
      throw new Error('UptimeRobot returned an invalid monitors response')
    }
    monitors = payload.data
  } catch (error) {
    console.error('Unable to load UptimeRobot monitor data:', error)
    return {
      configured: true,
      providerAvailable: false,
      checkedAt: new Date().toISOString(),
      services: emptyServices('unknown'),
      incidents: null,
    }
  }

  const monitorsByUrl = new Map<string, ProviderMonitor>()
  for (const monitor of monitors) {
    if (typeof monitor.url !== 'string') continue
    const url = normalizeUrl(monitor.url)
    if (url) monitorsByUrl.set(url, monitor)
  }

  let incidents: OpenIncident[] | null = null
  if (includeIncidents) {
    try {
      incidents = await fetchOpenIncidents(apiKey)
    } catch (error) {
      console.error('Unable to load UptimeRobot incident data:', error)
    }
  }

  return {
    configured: true,
    providerAvailable: true,
    checkedAt: new Date().toISOString(),
    services: Object.fromEntries(monitoredServices.map(service => {
      const monitor = monitorsByUrl.get(normalizeUrl(service.href) ?? '')
      return [service.id, { state: monitor ? mapProviderState(monitor.status) : 'not-monitored' }]
    })),
    incidents,
  }
}

export function getOverallState(snapshot: StatusSnapshot): OverallState {
  if (!snapshot.configured) return 'not-configured'
  if (!snapshot.providerAvailable) return 'unavailable'

  const states = Object.values(snapshot.services).map(service => service.state)
  if (states.includes('down')) return 'disruption'
  if (states.length > 0 && states.every(state => state === 'up')) return 'operational'
  return 'partial'
}

export function getServiceStateLabel(state: ServiceState): string {
  switch (state) {
    case 'up':
      return 'Operational'
    case 'down':
      return 'Service disruption'
    case 'paused':
      return 'Paused'
    case 'checking':
      return 'Awaiting first check'
    case 'not-monitored':
      return 'Not monitored'
    case 'unknown':
      return 'Status unavailable'
  }
}
