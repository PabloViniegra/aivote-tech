# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Poll organizers (primary):** Conference speakers, meetup hosts, and developer community organizers running live polls on how developers use AI with their attendees.
- **Voters (participants):** Event attendees and developers answering a shared poll link on their own devices without creating an account.

## Product Purpose

AIVote lets organizers draft, publish, and close live polls about developer AI usage and immediately show responses as they arrive. Success means an organizer can go from drafting a question to sharing a live link in seconds, attendees can cast a single verified vote with zero sign-up friction, and everyone can watch accurate counts, percentages, and hourly vote velocity update in real time.

## Positioning

Zero-friction, account-free voting paired with instant real-time results and hourly vote velocity tracking—built specifically for live developer and AI-usage polling rather than heavy survey suites or gated event platforms.

## Operating Context

- **Creator workflow:** Organizers sign in at `/login` (Google or email/password), manage polls in `/dashboard`, draft new polls at `/dashboard/new`, and control poll lifecycle (`draft` -> `open` -> `closed`) plus view live distribution and a 48-hour hourly vote timeline at `/dashboard/[pollId]`.
- **Voter workflow:** Attendees open a shareable `/p/[pollId]` link, pick one option, submit without signing in, and watch live per-option vote counts and percentages update via Firestore `onSnapshot`.
- **Live event setting:** Polls are shared during talks, meetups, or community sessions where participation happens in bursts and results are inspected immediately.

## Capabilities and Constraints

- **Poll structure:** Single-choice questions (1–200 characters) with 2–10 unique options (up to 100 characters each). Poll question, options, and owner are immutable once created.
- **Lifecycle:** Strict state transitions (`draft` -> `open` -> `closed`). Drafts cannot receive votes; closed polls stop accepting votes while keeping results visible.
- **Vote deduplication:** One vote per poll per signed-in UID or `httpOnly` `voter` cookie, enforced atomically via deterministic Firestore document IDs (`responses/{pollId}_{voterKey}`).
- **Data & security architecture:** All writes execute through Next.js Server Actions using `firebase-admin`. Firestore rules restrict client access to read-only `aggregates/*`. Server sessions rely on the `__session` cookie required by Firebase App Hosting.
- **Open decisions:** Whether public/featured polls will be surfaced on the landing page (`/`) is undecided; currently the landing page directs creators to `/dashboard/new`.

## Brand Commitments

- **Product name:** AIVote (`aivote-tech`).
- **Core product commitment:** Account-free public voting on shareable links.
- **Visual/brand assets:** No logo, brand marks, or binding visual identity constraints exist yet.

## Evidence on Hand

- Working Next.js web application with landing page (`src/app/page.tsx`), auth (`src/app/login/page.tsx`), creator dashboard (`src/app/dashboard/`), and public live voting (`src/app/p/[pollId]/page.tsx`).
- **Absences (do not fabricate):** No logos, press mentions, testimonials, customer quotes, user counts, or published AI-usage benchmark datasets exist yet.

## Product Principles

1. **Zero friction for voters:** Answering a live poll must never require an account, app install, or multi-step onboarding.
2. **Real-time truth over static snapshots:** Counts, percentages, and hourly velocity reflect live Firestore aggregates as votes arrive, never stale cached status.
3. **Lightweight organizer control:** Drafting, publishing, sharing, and closing a poll stay fast and unambiguous so speakers can run them live without distraction.
4. **Honest evidence:** Show only real poll mechanics and live data; never invent testimonials, respondent totals, or community benchmarks.
