import { getFirestore } from "firebase/firestore";
import { clientApp } from "./app";

export const clientDb = getFirestore(clientApp);
