import {
  type Auth,
  browserPopupRedirectResolver,
  connectAuthEmulator,
  initializeAuth,
  inMemoryPersistence,
} from "firebase/auth";
import { clientApp, useEmulators } from "./app";

// The server session cookie is the source of truth; the client auth state is only needed to mint an ID token.
// Lazy because the server bundle of firebase/auth has no popup resolver and would throw during prerender.
let auth: Auth | undefined;

export function getClientAuth() {
  if (auth) return auth;

  auth = initializeAuth(clientApp, {
    persistence: inMemoryPersistence,
    popupRedirectResolver: browserPopupRedirectResolver,
  });

  if (useEmulators) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099");
  }

  return auth;
}
