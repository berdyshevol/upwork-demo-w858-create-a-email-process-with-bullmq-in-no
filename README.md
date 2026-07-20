# FormFlow Mailer

## Live demo

https://upwork-demo-w858-create-a-email-pro.vercel.app


A BullMQ-style email routing pipeline: a two-step form enqueues a job, a worker resolves the recipient from a seeded employee table, applies an ordered routing rule set, renders the email from a per-step template, and a live Queue Monitor shows the job move through `waiting → active → completed` (or `failed` after retries) in real time.

## What this demonstrates

- **Multi-step form, independent submissions** — Request Details and Approval are separate forms, each carrying its own `employeeId` and enqueuing its own job (`app/page.tsx`, `components/FormWizard.tsx`).
- **Async enqueue** — `POST /api/submit` validates the payload with Zod and returns a `jobId` immediately without waiting for the job to run (`app/api/submit/route.ts`).
- **Recipient resolution + readable failure** — the worker looks up `employeeId` in the seeded employee table (`lib/data/employees.json`) and fails the job with a readable reason when there's no match (`lib/queue/processor.ts`).
- **Ordered, visible routing rules** — a 5-rule JSON rule set (`lib/data/rules.json`) decides `TO`/`CC` (default to the requester, switch to the manager on Approval, fall back to HR if there's no manager, CC Finance above $5,000, CC the Eng lead for Engineering). Every rule that fired is recorded on the job (`lib/rules-engine.ts`).
- **Template rendering** — subject/body are interpolated from `lib/data/templates.json` with no leftover `{{placeholders}}` (`lib/template-renderer.ts`).
- **Live Queue Monitor** — polls `GET /api/jobs` every ~1s and shows state, attempt count, resolved recipients, fired rules, and elapsed ms per job (`components/QueueMonitor.tsx`).
- **Email preview** — clicking a completed job opens the fully rendered email (`components/JobModal.tsx`, `GET /api/jobs/[id]`).
- **Retry with backoff** — a "Simulate SMTP failure" toggle forces the next submission to fail; it retries with exponential backoff up to 3 attempts and lands in `failed` with the error message.
- **Driver-agnostic queue** — `lib/queue/memory-driver.ts` and `lib/queue/redis-driver.ts` both implement the same `QueueDriver` interface (`enqueue` / `getJobs` / `getJob`) around the same `processJob` logic (`lib/queue/processor.ts`). The in-memory driver is used whenever `REDIS_URL` is unset (e.g. on the deployed demo); BullMQ + ioredis take over automatically if it's set. The header badge shows which one is active.
- **Rules & templates, read-only** — `/rules` shows the exact JSON rule set and both email templates the worker evaluates, so it's visible how routing is authored.

## Tech stack

Next.js (App Router) · TypeScript · Tailwind CSS v4 · BullMQ + ioredis (optional, via `REDIS_URL`) · Zod · Playwright

## Run locally

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. No environment variables or Redis instance are required — the app runs entirely on the in-memory queue driver by default. To exercise the BullMQ/Redis driver instead, set `REDIS_URL` before starting the app (e.g. `REDIS_URL=redis://localhost:6379 pnpm dev`).

### Tests

```bash
pnpm exec playwright install --with-deps chromium   # once
pnpm test
```

### Build

```bash
pnpm build
```
