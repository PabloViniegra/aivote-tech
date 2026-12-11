<div align="center">

# aivote-tech

**Live polling for developer talks, meetups, and communities — one verified vote per account, instant real-time results.**

[![CI](https://github.com/PabloViniegra/aivote-tech/actions/workflows/ci.yml/badge.svg)](https://github.com/PabloViniegra/aivote-tech/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-DD2C00?logo=firebase&logoColor=white)](https://firebase.google.com/)
[![Biome](https://img.shields.io/badge/Biome-2.4-60A5FA?logo=biome&logoColor=white)](https://biomejs.dev/)

[Features](#features) · [Architecture](#architecture) · [Getting Started](#getting-started) · [Deployment](#deployment) · [Contributing](#contributing)

<br />

<img src="demo/aivote-demo.gif" alt="AIVote live polling product demo showing bilingual landing page, verified voting, and stage presentation mode" width="900" />

</div>

---

## Overview

**aivote-tech** is a full-stack live polling web application built for running real-time polls on how developers use AI. Organizers can draft, publish, present with a QR code, and close polls in seconds; attendees vote via a shareable `/p/[pollId]` link with a verified account while everyone watches live counts, percentages, and hourly vote velocity update in real time.

## Features

- **Real-time results & velocity tracking** — Subscribes to `aggregates/{pollId}` via Firestore `onSnapshot` to stream total respondents, per-option vote counts and percentages, and a 48-hour hourly vote timeline (chart and tabular views).
- **Verified one-vote-per-account voting** — Shareable `/p/[pollId]` links display live results publicly while requiring an account with a verified email (email/password or Google) to cast a vote. Duplicate votes are rejected atomically via deterministic Firestore document IDs (`responses/{pollId}_{uid}`).
- **Organizer dashboard & stage presentation** — Signed-in creators manage the full poll lifecycle (`draft` → `open` → `closed`), draft polls with 2–10 unique options, edit or delete drafts, and project a live stage view with a generated QR code (`/dashboard/[pollId]/present`).
- **Bilingual experience (`en` / `es`)** — Localized App Router routes (`/en`, `/es`) with persistent language preferences on `/[locale]/profile`.
- **Server-enforced security** — Every Firestore write executes through Next.js Server Actions using `firebase-admin` and a verified `__session` cookie; [firestore.rules](firestore.rules) restricts client access to read-only `aggregates/*`.

## Architecture

```mermaid
flowchart LR
    Browser["Browser (Voter / Organizer)"]
    Actions["Next.js Server Actions (firebase-admin)"]
    Auth["Firebase Auth (__session cookie)"]
    Polls[("Firestore: polls & responses")]
    Agg[("Firestore: aggregates/{pollId}")]

    Browser -- "Mutations & votes" --> Actions
    Actions -- "Verify session & email_verified" --> Auth
    Actions -- "Transactional write (create response + increment)" --> Polls
    Actions -- "Atomic aggregate update" --> Agg
    Agg -. "Real-time onSnapshot (read-only)" .-> Browser
```

### Data Model & Security

| Collection | Access | Purpose |
| --- | --- | --- |
| `polls/{pollId}` | Server-only (`firebase-admin`) | Poll metadata, options, owner UID, and lifecycle status (`draft`, `open`, `closed`). Indexed by `ownerId` + `createdAt`. |
| `responses/{pollId}_{uid}` | Server-only (`firebase-admin`) | Vote deduplication records created inside a Firestore transaction (`ALREADY_EXISTS` rejects duplicate votes). |
| `aggregates/{pollId}` | Public read-only (`firestore.rules`) | Live status, total votes, per-option counts, and hourly buckets streamed to clients via `onSnapshot`. |

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Cache Components, React Compiler, Turbopack), React 19.3 |
| Language & Styling | TypeScript 5 (`strict: true`), Tailwind CSS 4 |
| Forms & Validation | React Hook Form, Zod |
| Auth & Database | Firebase Authentication, Cloud Firestore (`firebase` + `firebase-admin`) |
| Quality & Testing | Biome 2.4, Oxlint (`anti-slop` rules), Node.js native test runner (`node --test`) |
| Hosting & CI/CD | Firebase App Hosting (`apphosting.yaml`), GitHub Actions (`.github/workflows/ci.yml`) |

## Getting Started

### Prerequisites

- **Node.js 24+** (required for `pnpm test` and aligned with CI)
- **pnpm 11** (`packageManager: pnpm@11.2.2`)
- A Firebase project with **Firebase Authentication** and **Cloud Firestore** enabled

### 1. Clone and install dependencies

```bash
git clone https://github.com/PabloViniegra/aivote-tech.git
cd aivote-tech
pnpm install
```

### 2. Configure environment variables

Create a `.env.local` file in the repository root with your Firebase web app configuration and Google Cloud project ID:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
GOOGLE_CLOUD_PROJECT=your-project-id
```

Authenticate Application Default Credentials so `firebase-admin` can reach Firestore and Auth locally:

```bash
gcloud auth application-default login
```

### 3. Deploy Firestore rules and indexes

Deploy [firestore.rules](firestore.rules) and [firestore.indexes.json](firestore.indexes.json) to your Firebase project:

```bash
npx -y firebase-tools@latest deploy --only firestore --project your-project-id
```

*(Optional)* Seed the featured AI-usage polls idempotently:

```bash
FEATURED_OWNER_UID=your-uid pnpm seed
```

### 4. Run the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

Defined in [package.json](package.json):

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run Biome and Oxlint (`anti-slop`) checks (`biome check && oxlint`) |
| `pnpm test` | Run unit tests with Node.js 24 (no Firebase setup required) |
| `pnpm format` | Format files in place with Biome (`biome format --write`) |
| `pnpm seed` | Seed featured AI-usage polls in Firestore (idempotent) |

## Deployment

Production runs on **Firebase App Hosting** (configured in [apphosting.yaml](apphosting.yaml)) and deploys automatically on pushes to `main` via [.github/workflows/ci.yml](.github/workflows/ci.yml) after `pnpm lint`, `pnpm test`, and `pnpm build` pass.

For manual operations, the repository includes a [Makefile](Makefile) with shortcuts (`make help` lists all targets, including `make check`, `make deploy`, `make deploy-firestore`, `make status`, and `make logs`).

## Project Structure

```text
.
├── .github/
│   ├── workflows/ci.yml          # CI checks (lint, test, build) and App Hosting deploy
│   └── pull_request_template.md  # Pull request template
├── scripts/                      # Featured poll seeding script
├── src/
│   ├── app/
│   │   ├── [locale]/
│   │   │   ├── page.tsx          # Landing page with live featured poll
│   │   │   ├── login/            # Sign-in
│   │   │   ├── register/         # Account registration
│   │   │   ├── profile/          # Account details and language preference
│   │   │   ├── dashboard/        # Poll list, creation, edit, management, and stage view
│   │   │   └── p/[pollId]/       # Public voting and live results
│   │   └── actions/              # Server Actions (auth.ts, polls.ts, profile.ts)
│   ├── components/               # Forms, voting UI, admin controls, stage view, live charts
│   └── lib/
│       ├── firebase/             # Client SDK, Auth helpers, and Admin SDK
│       ├── messages/             # English (en.ts) and Spanish (es.ts) dictionaries
│       ├── polls.ts              # Server-only Firestore poll queries
│       ├── poll-mutations.ts     # Transactional poll and vote mutations
│       ├── session.ts            # __session cookie verification
│       ├── use-aggregate.ts      # Real-time Firestore aggregate subscription
│       └── types.ts              # Shared domain types
├── tools/oxlint/anti-slop/       # Custom Oxlint rules
├── apphosting.yaml               # Firebase App Hosting configuration
├── firestore.rules               # Client read-only aggregates/* rules
├── firestore.indexes.json        # Composite Firestore indexes
└── Makefile                      # Local dev and Firebase deployment shortcuts
```

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for local setup instructions, coding conventions, and the pull request workflow.

## License

This project is licensed under the [MIT License](LICENSE).
