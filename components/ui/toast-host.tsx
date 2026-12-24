"use client";

import { useEffect, useState } from "react";

import { TOAST_EVENT } from "@/lib/toast";

const SHOW_FOR_MS = 4000;

/** Shows one message at a time. The region is always in the page, so every message is announced. */
export function ToastHost() {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = (event: Event) => {
      const message = (event as CustomEvent<string>).detail;
      setToast((last) => ({ id: (last?.id ?? 0) + 1, message }));
      clearTimeout(timer);
      timer = setTimeout(() => setToast(null), SHOW_FOR_MS);
    };
    window.addEventListener(TOAST_EVENT, show);
    return () => {
      window.removeEventListener(TOAST_EVENT, show);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-90 flex justify-center px-5"
    >
      {toast && (
        <p
          key={toast.id}
          className="animate-pop rounded-sm border border-line-strong bg-surface-3 px-4 py-3 type-small text-ink shadow-float"
        >
          {toast.message}
        </p>
      )}
    </div>
  );
}
