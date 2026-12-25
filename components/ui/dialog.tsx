"use client";

import { type ReactNode, useEffect, useRef } from "react";

import { cn } from "@/lib/cn";

/**
 * A modal on the native dialog element. The browser traps focus, closes it on Esc and returns
 * focus to where it was. An element with `data-autofocus` gets the focus first. Safari does not
 * focus a button that is clicked, so the button that opens a dialog has to focus itself.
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
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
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
        "bg-surface text-ink backdrop:bg-[rgb(0_0_0/0.6)]",
        placement === "center" &&
          "m-auto w-[min(40rem,calc(100vw-2.5rem))] animate-pop rounded-lg border border-line-strong bg-surface shadow-float",
        placement === "sheet" && "m-0 h-dvh max-h-none w-screen max-w-none animate-fade bg-canvas",
        className,
      )}
    >
      {children}
    </dialog>
  );
}
