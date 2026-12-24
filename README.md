# Intake — AI Intake Automation for Small Law Firms

**Live demo:** [law-firm-intake-sage.vercel.app](https://law-firm-intake-sage.vercel.app)

A working AI intake agent for small law firms. Intake qualifies new enquiries, runs a conflict check against firm records, opens a matter file, and turns client answers into a first-draft document — with every enquiry held for a solicitor's sign-off before anything goes out.

## What this is

Unlike a scripted mockup, the live chat on the demo is backed by a real agent loop: a Gemini model with function-calling tools that can look up conflicts, open matters, and write matter-file updates to a real Postgres database (Neon, via Prisma) as the conversation happens. A separate scripted walkthrough is also included on the page for a quick look without typing.

Real integrations built out alongside the chat agent:
- **Conflict checking** against seeded client/matter records before a human ever opens the file.
- **Clio OAuth integration** (`lib/clio.ts`) — authorizes against the real Clio API and syncs matter data.
- **Twilio voice webhooks** (`app/api/voice/`) — the same intake agent answering phone enquiries, not just web chat.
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

This is a portfolio demo, not a production system. Do not enter real personal details.

- `SESSION_SECRET` (32+ random characters) is required. Chat and sign-in refuse to run without it.
- Chat is limited per session, per client and per day; messages are capped at 1,000 characters.
- Password sign-in allows 5 attempts per client in 15 minutes.
- Voice webhooks are rejected unless `TWILIO_AUTH_TOKEN` is set and the signature is valid.
- Connecting Clio requires a signed-in reviewer.
- Changing the review password signs out existing sessions.
- Run `npm test` for the security tests.

Known limits: one shared password, no per-user accounts, and no automatic deletion of stored messages.

## License

MIT — see [LICENSE](LICENSE).
