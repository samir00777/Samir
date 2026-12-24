"use client";

import { type ReactNode, useEffect, useRef } from "react";

import { cn } from "@/lib/cn";

/**
 * A modal on the native dialog element. The browser traps focus, closes it on Esc and returns
 * focus to where it was. `placement` is a centred panel or a full-screen sheet.
 */
export function Dialog({
  open,
  onClose,
  label,
  placement = "center",
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  placement?: "center" | "sheet";
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const opener = document.activeElement;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.documentElement.style.overflow = "";
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [open]);

  if (!open) return null;
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === ref.current && onClose()}
      className={cn(
        "backdrop:bg-black/60 bg-surface text-ink",
        placement === "center" &&
          "m-auto w-[min(40rem,calc(100vw-2.5rem))] animate-pop rounded-lg border border-line-strong shadow-float",
        placement === "sheet" && "m-0 h-dvh max-h-none w-screen max-w-none animate-fade bg-canvas",
        className,
      )}
    >
      {children}
    </dialog>
  );
}
