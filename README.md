# DT Infrastructure Hub

Personal infrastructure control centre for Dipesh Timilsina.

## Current phase
Phase 1 dashboard scaffold:
- Responsive dark dashboard with a light-mode switch
- Shortcuts to the seven existing websites
- Cloudflare, GitHub and Vercel dashboard shortcuts
- Worker health endpoint at `/api/health`

The Watchdog tiles are intentionally placeholders until its existing API is inspected and connected. No fake live status is shown.

## Stack
- Cloudflare Workers with Static Assets
- Vanilla HTML, CSS and JavaScript
- Cloudflare Access protection to be configured before private use

## Local development
```bash
npm install --save-dev wrangler
npx wrangler dev
```

## Deploy
```bash
npx wrangler deploy
```

## Important security note
This repository is public. Do not commit API tokens, passwords, account secrets, or private configuration. Configure secrets with Wrangler or the Cloudflare dashboard. Set up Cloudflare Access for the dashboard hostname before using it as a private control centre.
