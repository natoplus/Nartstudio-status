# Nartstudio Ecosystem Status

When configured, the status site reads current HTTP monitor state and open incidents from UptimeRobot. UptimeRobot performs checks independently of Vercel; this site never probes a website and labels it healthy based only on page rendering.

## Development

```bash
npm install
npm run dev
```

## Enable monitoring

The recommended provider is [UptimeRobot Free](https://uptimerobot.com/pricing/): it currently includes up to 50 monitors, five-minute checks, email alerts and one basic public status page. This inventory uses 11 monitors.

1. Create a free UptimeRobot account at [uptimerobot.com/sign-up](https://uptimerobot.com/sign-up) and verify the email address that should receive outage and recovery alerts.
2. Create an HTTP(s) monitor for each production URL below. Use HTTPS, the default five-minute interval, and clear monitor names.
3. Enable the account email alert contact for each monitor. Optionally create UptimeRobot's public status page as an independent fallback if this Vercel-hosted status site is unavailable.
4. In UptimeRobot **Integrations → API**, create a **read-only** API key.
5. Add the key as `UPTIMEROBOT_API_KEY` in the Vercel project for this STATUS repository, under **Settings → Environment Variables**, scoped to **Production**. Do not use a `NEXT_PUBLIC_` variable. For local development, put it in `STATUS/.env.local`; that file is git-ignored.
6. Redeploy STATUS. Confirm each website shows **Operational** after its first successful provider check. **Not monitored** means a monitor is missing or its URL does not match the inventory; **Status unavailable** means the provider could not confirm the state.

### Monitored sites

| Service | Production URL |
| --- | --- |
| Nartstudio | <https://nartstudio.vercel.app/> |
| NCU | <https://ncunartstudio.vercel.app/> |
| Oubyt | <https://oubyt.vercel.app/> |
| Pylothouse | <https://pylothouse.vercel.app/> |
| Nartstudio Shop | <https://nartstudioshop.vercel.app/> |
| Academy | <https://nartstudioacademy.vercel.app/> |
| Campaigns | <https://nartstudiocampaigns.vercel.app/> |
| Clients | <https://nartstudioclients.vercel.app/> |
| Help | <https://nartstudiohelp.vercel.app/> |
| Links | <https://nartstudiolinks.vercel.app/> |
| Status | <https://nartstudiostatus.vercel.app/> |

The dashboard reads monitors and open incidents using UptimeRobot's read-only API. Responses are cached at the Vercel edge for 60 seconds to reduce API usage without serving stale health data after a provider failure. Missing credentials leave the site in an explicit setup-needed state; provider failures are shown as unknown, never as operational. Monitor history and notification delivery remain with UptimeRobot.
