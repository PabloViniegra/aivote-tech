"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { clientDb } from "@/lib/firebase/client";
import type { Aggregate } from "@/lib/types";

export type AggregateState =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "error" }
  | { kind: "ready"; data: Aggregate };

export function useAggregate(pollId: string): AggregateState {
  const [state, setState] = useState<AggregateState>({ kind: "loading" });

  useEffect(() => {
    return onSnapshot(
      doc(clientDb, "aggregates", pollId),
      (snap) =>
        setState(
          snap.exists()
            ? // SAFETY: aggregates are written only by the publish/close/vote Server Actions with this shape; client writes are denied by firestore.rules.
              { kind: "ready", data: snap.data() as Aggregate }
            : { kind: "missing" },
        ),
      () => setState({ kind: "error" }),
    );
  }, [pollId]);

  return state;
}
