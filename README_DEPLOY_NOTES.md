
# Lydia AI – Vercel Deployment Notes

## Install dependencies
npm i

## Required env vars
Create `.env.local` with:
NEXT_PUBLIC_ELEVENLABS_AGENT_ID=YOUR_AGENT_ID
ELEVENLABS_API_KEY=YOUR_SERVER_API_KEY  # optional if agent is public

## Build locally
npm run build

## Common fixes
- If you see `Module not found: Can't resolve '@elevenlabs/client'`, ensure `@elevenlabs/client` appears in dependencies and re-run `npm i`.
- The ElevenLabs client is **dynamically imported on click** to avoid SSR issues. Keep `"use client"` at top of `app/page.tsx`.
- If your agent is PUBLIC, the token API will return `{}` and session will still connect.
