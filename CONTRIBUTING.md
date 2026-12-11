# Contributing to aivote-tech

Thank you for your interest in contributing to **aivote-tech**! Whether you are fixing a bug, improving documentation, or proposing a new feature, this guide outlines how to set up your environment and submit changes smoothly.

## Ways to Contribute

- **Report a bug:** Open an issue with clear reproduction steps, expected vs. actual behavior, and environment details.
- **Suggest an enhancement:** Open an issue describing the use case and proposed behavior before starting large changes so we can align on scope.
- **Submit a pull request:** Fork the repository, work on a focused branch, and open a PR using the repository template.

## Development Setup

### Prerequisites

- **Node.js 24+** (matches CI and supports native TypeScript execution for `pnpm test`)
- **pnpm 11** (`packageManager: pnpm@11.2.2`)
- A Firebase project with **Firebase Authentication** and **Cloud Firestore** enabled (only needed for running the full app locally; unit tests run without Firebase)

### Local Installation

1. Fork and clone the repository:

   ```bash
   git clone https://github.com/<your-username>/aivote-tech.git
   cd aivote-tech
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Configure `.env.local` in the repository root:

   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   GOOGLE_CLOUD_PROJECT=your-project-id
   ```

4. Authenticate Application Default Credentials for local `firebase-admin` access:

   ```bash
   gcloud auth application-default login
   ```

5. Start the development server:

   ```bash
   pnpm dev
   ```

## Architecture & Coding Conventions

Please keep the following project conventions in mind when writing code:

- **Strict TypeScript:** `strict: true` is enabled. Prefer explicit domain types over `any` or unsafe assertions.
- **Formatting & Linting:**
  - **Biome 2.4** enforces 2-space indentation, import organization, and recommended Next.js/React rules. Run `pnpm format` to auto-format.
  - **Oxlint** runs custom rules under `tools/oxlint/anti-slop/` (configured in `.oxlintrc.json`).
- **Server-enforced writes:** All Firestore mutations must go through Next.js Server Actions (`src/app/actions/`) using `firebase-admin`. Client access in `firestore.rules` is intentionally restricted to read-only `aggregates/*`.
- **Server-only modules:** Modules that access `firebase-admin` or server secrets must import `"server-only"` at the top.
- **Auth & caching:**
  - Server session cookies must be named `__session` (required by Firebase App Hosting).
  - Dynamic server reads using `Date.now()`, session verification, or Firestore calls must call `await io()` to stay compatible with Next.js Cache Components (`cacheComponents: true`).
- **Localization (i18n):** Any user-facing copy must be updated in both English (`src/lib/messages/en.ts`) and Spanish (`src/lib/messages/es.ts`).

## Commit Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` a new feature
- `fix:` a bug fix
- `docs:` documentation-only changes
- `refactor:` code restructuring without behavior change
- `test:` adding or updating tests
- `chore:` maintenance, dependencies, or tooling updates

Keep commits focused and atomic.

## Pull Request Process

1. Create a descriptive branch from `main` (for example, `feat/stage-qr-sizing` or `fix/vote-dedup-error`).
2. Make focused changes and add or update unit tests when changing domain logic.
3. Run the full verification suite locally — this mirrors `.github/workflows/ci.yml`:

   ```bash
   pnpm lint
   pnpm test
   pnpm build
   ```

4. Open a pull request against `main` and fill out `.github/pull_request_template.md`. Include screenshots or short recordings for UI changes.

## License

By contributing to **aivote-tech**, you agree that your contributions will be licensed under the [MIT License](LICENSE).
