![Intake: AI Intake Automation for Small Law Firms: Qualify enquiries, check conflicts and hold drafts for human review](docs/assets/banner.svg)

# Intake: AI Intake Automation for Small Law Firms

**Qualify enquiries, check conflicts and hold drafts for human review**

![Next.js](https://img.shields.io/badge/Next.js-0D1B2E?style=flat-square&logo=nextdotjs&logoColor=22D3EE) ![TypeScript](https://img.shields.io/badge/TypeScript-0D1B2E?style=flat-square&logo=typescript&logoColor=22D3EE) ![Gemini](https://img.shields.io/badge/Gemini-0D1B2E?style=flat-square) ![Prisma](https://img.shields.io/badge/Prisma-0D1B2E?style=flat-square&logo=prisma&logoColor=22D3EE)

> **Portfolio prototype. No public demo is offered at present.** Not a production system; use fictional data only.

| At a glance |  |
|---|---|
| **What it is** | A chat agent that takes a new legal enquiry through conflict check, matter opening and first draft. |
| **Why it matters** | Small firms lose time on intake, and an unchecked conflict or draft is a professional risk. |
| **Skills shown** | Tool-calling agents, database design, human-in-the-loop review, API security. |
| **What was achieved** | A working prototype loop in code, with every draft held for solicitor sign-off. |

## Project overview

A Gemini model calls four tools (conflict check, create matter, generate draft, flag for review) that read and write a Postgres database. A separate scripted walkthrough is included.

## Architecture

```mermaid
flowchart TD
  U[Enquirer chat] --> A[Gemini agent loop]
  A --> T[Tools: conflict check, matter, draft, flag]
  T --> D[(Postgres via Prisma)]
  D --> R[Solicitor review queue]
```
Code for Clio sync and Twilio phone intake is included and switched off by default.

## Technology stack

- Next.js 16 (App Router) · React 19 · TypeScript
- Google Gemini API (`@google/genai`) with function-calling tools for the agent loop
- Prisma + Neon (serverless Postgres)
- Twilio (voice webhooks)
- Clio OAuth (practice management sync)
- Tailwind CSS v4

## Integrations

- **Conflict checking** against seeded client/matter records before a human ever opens the file.
- **Clio OAuth integration** (`lib/clio.ts`) — code for Clio authorization and matter sync; switched off in the public demo.
- **Twilio voice webhooks** (`app/api/voice/`) — phone intake; switched off in the public demo.
- **Solicitor review queue** (`app/review/`) — an authenticated queue where every AI-drafted output is held for human sign-off before it's actioned.

## Getting started

```bash
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Requires `GEMINI_API_KEY`, a Neon `DATABASE_URL`, and (for the Clio/Twilio integrations) `CLIO_CLIENT_ID`/`CLIO_CLIENT_SECRET`/`CLIO_REDIRECT_URI` and Twilio credentials as environment variables.

Open [http://localhost:3000](http://localhost:3000) to view it.

## Repository structure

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

## Potential value

A firm could use this pattern to structure intake before a solicitor reviews it. No time saving or client outcome has been measured, and it has not been used by a law firm.

## Skills demonstrated

- Function-calling agent design.
- Human review as a safety control.
- Session handling and rate limiting.
- Security testing.

## License

MIT — see [LICENSE](LICENSE).

## Author

**Dinesh Navaneethan**<br>
MSc Artificial Intelligence with Business Strategy — Aston University

[Portfolio](https://dinesh-0707.github.io/portfolio/) · [LinkedIn](https://www.linkedin.com/in/dineshnavaneethan/)
