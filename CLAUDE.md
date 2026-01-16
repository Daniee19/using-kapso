# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Architecture

This is a Next.js 14 application using the App Router with Kapso WhatsApp Cloud API integration.

### Key Integration Points

- **Kapso WhatsApp Client**: Uses `@kapso/whatsapp-cloud-api` package to send WhatsApp messages via Kapso's proxy API (`https://api.kapso.ai/meta/whatsapp`)
- **Webhook Endpoint**: `/api/webhooks/whatsapp` receives WhatsApp events from Kapso

### Project Structure

- `src/app/api/webhooks/whatsapp/route.ts` - WhatsApp webhook handler (POST)
- `src/app/services/Enviar.tsx` - WhatsApp message sending service using Kapso client
- `src/app/scripts/RegisterKapsoWebhook.ts` - Script to register webhook with Kapso platform

### Environment Variables

Required environment variables (see `.env`):
- `KAPSO_API_KEY` - Kapso platform API key
- `KAPSO_CONFIG_ID` - WhatsApp configuration ID for webhook registration
- `KAPSO_WEBHOOK_SECRET` - Secret key for webhook verification
- `WEBHOOK_URL` - Public URL for receiving webhooks

### Path Aliases

`@/*` maps to `./src/*` (configured in tsconfig.json)
