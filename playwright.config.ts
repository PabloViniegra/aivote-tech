import { defineConfig } from "@playwright/test";

const projectId = "demo-aivote";

if (
  process.env.GCLOUD_PROJECT !== projectId ||
  process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080" ||
  process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9099"
) {
  throw new Error("Run pnpm test:e2e with the local Firebase emulators.");
}

const baseURL = "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.pw.ts",
  timeout: 90000,
  expect: { timeout: 15000 },
  use: { baseURL },
  webServer: {
    command: "next dev --hostname 127.0.0.1 --port 3100",
    url: `${baseURL}/en/login`,
    env: {
      GOOGLE_CLOUD_PROJECT: projectId,
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: projectId,
      NEXT_PUBLIC_FIREBASE_API_KEY: "demo-key",
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "demo-aivote.firebaseapp.com",
    },
  },
});
