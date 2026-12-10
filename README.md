# aivote-tech

[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-DD2C00?logo=firebase&logoColor=white)](https://firebase.google.com/)
[![Biome](https://img.shields.io/badge/Biome-2.4-60A5FA?logo=biome&logoColor=white)](https://biomejs.dev/)

Web application for running live polls on how developers use AI, featuring a real-time counter of respondents and live result visualizations.

## Features

- **Real-time response counter and results**: Tracks total respondents (`aggregates/{pollId}`), per-option vote counts and percentages, and an hourly vote timeline (last 48 hours with a tabular view) updated live via Firestore `onSnapshot`.
- **Verified voting**: Shareable `/p/[pollId]` links show live results to anyone; voting requires an account with a verified email. Duplicate votes are rejected per user using deterministic document IDs.
- **Poll management dashboard**: Signed-in creators (`/[locale]/login`, `/[locale]/dashboard`) can draft polls with 2 to 10 unique options, edit or delete drafts, publish them (`draft` to `open`), present live results with a QR code (`/present`), and close them (`open` to `closed`).
- **Localized routes & profile**: English (`/en`) and Spanish (`/es`) routes with language preference persistence on `/[locale]/profile`.
- **Server-enforced writes**: All Firestore mutations run through Next.js Server Actions with `firebase-admin`; [firestore.rules](firestore.rules) restricts client access to read-only `aggregates/*`.

## Prerequisites

- Node.js 20+
- `pnpm` 11 (`packageManager: pnpm@11.2.2`)
- A Firebase project with **Firebase Authentication** and **Cloud Firestore** enabled

## Getting Started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Create a `.env.local` file in the repository root with your Firebase web app configuration and Google Cloud project ID (used by `firebase-admin` via Application Default Credentials):

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
GOOGLE_CLOUD_PROJECT=your-project-id
```

For local server-side Firestore and Auth calls, authenticate Application Default Credentials (for example, `gcloud auth application-default login`).

### 3. Deploy Firestore rules and indexes

The repository includes [firestore.rules](firestore.rules) (read-only public access to `aggregates/*`) and [firestore.indexes.json](firestore.indexes.json) (composite index on `polls` by `ownerId` and `createdAt`). Deploy them to your Firebase project before running against Firestore.

### 4. Start the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

Defined in [package.json](package.json):

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run Biome and Oxlint (`anti-slop`) checks (`biome check && oxlint`) |
| `pnpm test` | Run unit tests with Node.js 24, with no Firebase setup required |
| `pnpm format` | Format files in place with Biome (`biome format --write`) |
| `pnpm seed` | Create the featured AI-usage polls in Firestore (idempotent; `FEATURED_OWNER_UID` sets the owner) |

## Project Structure

```text
src/
  app/
    [locale]/
      page.tsx                # Landing page with live featured poll
      login/page.tsx          # Sign-in
      register/page.tsx       # Account registration
      profile/page.tsx        # Account details and language preference
      dashboard/              # Owner poll list, creation, edit, management, and presentation
      p/[pollId]/page.tsx     # Public voting and live results
    actions/                  # Server Actions (auth.ts, polls.ts, profile.ts)
  components/                 # Forms, voting UI, admin controls, presentation view, live charts
  lib/
    firebase/                 # Client SDK, Auth helpers, and Admin SDK
    messages/                 # English (en.ts) and Spanish (es.ts) dictionaries
    polls.ts                  # Server-only Firestore poll queries
    poll-mutations.ts         # Transactional poll and vote mutations
    session.ts                # __session cookie verification
    use-aggregate.ts          # Real-time Firestore aggregate subscription
    types.ts                  # Shared domain types
```

Configuration files at the root include [apphosting.yaml](apphosting.yaml) (Firebase App Hosting runtime and public env), [firebase.json](firebase.json), [firestore.rules](firestore.rules), [firestore.indexes.json](firestore.indexes.json), [next.config.ts](next.config.ts), and [biome.json](biome.json).
