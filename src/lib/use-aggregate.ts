"use client";

import { useEffect, useState } from "react";
import type { Aggregate } from "@/lib/types";

export type AggregateState =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "error" }
  | { kind: "ready"; data: Aggregate };

export function useAggregate(pollId: string): AggregateState {
  const [state, setState] = useState<AggregateState>({ kind: "loading" });

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    // Loaded lazily so the ~130 KB Firestore SDK stays off the hydration critical path.
    Promise.all([
      import("firebase/firestore"),
      import("@/lib/firebase/client"),
    ]).then(
      ([{ doc, onSnapshot }, { clientDb }]) => {
        if (cancelled) return;

        unsubscribe = onSnapshot(
          doc(clientDb, "aggregates", pollId),
          (snap) =>
            setState(
              snap.exists()
                ? // SAFETY: aggregates are written only by the publish/close Server Actions and the countVote Cloud Function with this shape; client writes are denied by firestore.rules.
                  { kind: "ready", data: snap.data() as Aggregate }
                : { kind: "missing" },
            ),
          () => setState({ kind: "error" }),
        );
      },
      () => setState({ kind: "error" }),
    );

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [pollId]);

  return state;
}
