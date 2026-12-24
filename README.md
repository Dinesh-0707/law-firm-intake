# Intake — AI Intake Automation for Small Law Firms

**Live demo:** temporarily offline for security maintenance.

A working AI intake agent for small law firms. Intake qualifies new enquiries, runs a conflict check against firm records, opens a matter file, and turns client answers into a first-draft document — with every enquiry held for a solicitor's sign-off before anything goes out.

## What this is

Unlike a scripted mockup, the live chat on the demo is backed by a real agent loop: a Gemini model with function-calling tools that can look up conflicts, open matters, and write matter-file updates to a real Postgres database (Neon, via Prisma) as the conversation happens. A separate scripted walkthrough is also included on the page for a quick look without typing.

Real integrations built out alongside the chat agent:
- **Conflict checking** against seeded client/matter records before a human ever opens the file.
- **Clio OAuth integration** (`lib/clio.ts`) — code for Clio authorization and matter sync; switched off in the public demo.
- **Twilio voice webhooks** (`app/api/voice/`) — phone intake; switched off in the public demo.
- **Solicitor review queue** (`app/review/`) — an authenticated queue where every AI-drafted output is held for human sign-off before it's actioned.

## Tech stack

- Next.js 16 (App Router) · React 19 · TypeScript
- Google Gemini API (`@google/genai`) with function-calling tools for the agent loop
- Prisma + Neon (serverless Postgres)
- Twilio (voice webhooks)
- Clio OAuth (practice management sync)
- Tailwind CSS v4

## Getting started

```bash
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Requires `GEMINI_API_KEY`, a Neon `DATABASE_URL`, and (for the Clio/Twilio integrations) `CLIO_CLIENT_ID`/`CLIO_CLIENT_SECRET`/`CLIO_REDIRECT_URI` and Twilio credentials as environment variables.

Open [http://localhost:3000](http://localhost:3000) to view it.

## Project structure

- `app/LiveChat.tsx` / `app/api/chat/route.ts` — the live chat UI and the agent's chat endpoint
- `lib/agent.ts` — the Gemini agent loop and its function-calling tools (conflict check, open matter, etc.)
- `lib/clio.ts` — Clio OAuth flow and practice-management sync
- `app/api/voice/` — Twilio voice webhook handlers for phone-based intake
- `app/review/` — the authenticated solicitor review queue
- `prisma/schema.prisma` — the data model (clients, matters, conflict records, review items)

## Security notes

This is a portfolio demo, not a production system. Use fictional data only.

- `SESSION_SECRET` (32+ random characters) is required. Chat and sign-in refuse to run without it.
- Chat is limited per session, per client and per day; messages are capped at 1,000 characters.
- Password sign-in allows 5 attempts per client in 15 minutes. Sessions last 2 hours and are revoked on sign-out.
- Phone calls are off unless `VOICE_ENABLED=true` and `TWILIO_AUTH_TOKEN` are set. There is no replay protection.
- Preview deployments get no database unless `PREVIEW_DATABASE_URL` is set.
- Set `MESSAGE_RETENTION_DAYS` to delete older messages automatically. It is off by default.
- Clio sync is off unless `CLIO_ENABLED=true` (tokens would be stored without extra encryption).
- Tables live in the `law_intake` Postgres schema. Production builds run `prisma migrate deploy`; preview builds do not.
- Run `npm test` for the security tests.

Known limits: one shared password, no per-user accounts, and demo records are not deleted automatically.

## License

MIT — see [LICENSE](LICENSE).
