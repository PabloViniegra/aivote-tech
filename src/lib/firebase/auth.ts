import {
  type Auth,
  browserPopupRedirectResolver,
  initializeAuth,
  inMemoryPersistence,
} from "firebase/auth";
import { clientApp } from "./app";

// The server session cookie is the source of truth; the client auth state is only needed to mint an ID token.
// Lazy because the server bundle of firebase/auth has no popup resolver and would throw during prerender.
let auth: Auth | undefined;

export function getClientAuth() {
  auth ??= initializeAuth(clientApp, {
    persistence: inMemoryPersistence,
    popupRedirectResolver: browserPopupRedirectResolver,
  });

  return auth;
}
