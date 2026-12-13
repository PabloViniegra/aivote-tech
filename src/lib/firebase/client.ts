import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { clientApp, useEmulators } from "./app";

export const clientDb = getFirestore(clientApp);

if (useEmulators) {
  connectFirestoreEmulator(clientDb, "127.0.0.1", 8080);
}
