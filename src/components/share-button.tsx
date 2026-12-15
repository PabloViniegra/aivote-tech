"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useLocale } from "@/components/locale-provider";
import { messages } from "@/lib/i18n";

const subscribe = () => () => {};

export function ShareButton({ url }: { url: string }) {
  const t = messages(useLocale());
  const [failed, setFailed] = useState(false);
  // Desktop share sheets are non-modal, and a second share() while one is open rejects with InvalidStateError.
  const sharing = useRef(false);

  // Web Share is missing on most desktop Firefox and Linux browsers; the copy button covers them.
  const supported = useSyncExternalStore(
    subscribe,
    () => "share" in navigator,
    () => false,
  );

  if (!supported) return null;

  const share = async () => {
    if (sharing.current) return;

    sharing.current = true;
    setFailed(false);

    try {
      await navigator.share({ url });
    } catch (err) {
      // Dismissing the share sheet rejects with AbortError, which is a user choice, not a failure.
      setFailed(!(err instanceof DOMException && err.name === "AbortError"));
    } finally {
      sharing.current = false;
    }
  };

  return (
    <>
      <button type="button" onClick={share} className="btn-secondary text-sm">
        {t.share}
      </button>
      {failed && (
        <p role="alert" className="basis-full text-sm text-alert">
          {t.shareFailed}
        </p>
      )}
    </>
  );
}
