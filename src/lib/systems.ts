export type MonitoredService = {
  id: string
  name: string
  purpose: string
  href: string
  group: string
}

export const monitoredServices: MonitoredService[] = [
  { id: 'nartstudio', name: 'Nartstudio', purpose: 'Studio website', href: 'https://nartstudio.vercel.app/', group: 'Public websites' },
  { id: 'ncu', name: 'NCU', purpose: 'Comic-universe discovery', href: 'https://ncunartstudio.vercel.app/', group: 'Public websites' },
  { id: 'oubyt', name: 'Oubyt', purpose: 'Animation and production studio', href: 'https://oubyt.vercel.app/', group: 'Public websites' },
  { id: 'pylothouse', name: 'Pylothouse', purpose: 'Story reading and creator platform', href: 'https://pylothouse.vercel.app/', group: 'Public websites' },
  { id: 'shop', name: 'Nartstudio Shop', purpose: 'Preview storefront', href: 'https://nartstudioshop.vercel.app/', group: 'Public websites' },
  { id: 'academy', name: 'Academy', purpose: 'Creator learning resources', href: 'https://nartstudioacademy.vercel.app/', group: 'Supporting services' },
  { id: 'campaigns', name: 'Campaigns', purpose: 'Campaign planning resources', href: 'https://nartstudiocampaigns.vercel.app/', group: 'Supporting services' },
  { id: 'clients', name: 'Clients', purpose: 'Client portal', href: 'https://nartstudioclients.vercel.app/', group: 'Supporting services' },
  { id: 'help', name: 'Help', purpose: 'Pylothouse help centre', href: 'https://nartstudiohelp.vercel.app/', group: 'Supporting services' },
  { id: 'links', name: 'Links', purpose: 'Ecosystem link hub', href: 'https://nartstudiolinks.vercel.app/', group: 'Supporting services' },
  { id: 'status', name: 'Status', purpose: 'Ecosystem status website', href: 'https://nartstudiostatus.vercel.app/', group: 'Supporting services' },
]
