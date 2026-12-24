"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

import { copyText } from "@/lib/toast";

import { Button, type ButtonProps, IconButton } from "./button";

/** Copies text. Shows a tick for two seconds, and the toast announces the result. */
export function CopyButton({
  text,
  label,
  message,
  children,
  ...props
}: { text: string; label: string; message: string } & Omit<ButtonProps, "onClick">) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => setCopied(await copyText(text, message));
  const Icon = copied ? Check : Copy;
  const icon = <Icon aria-hidden className="size-4" strokeWidth={1.5} />;

  if (!children) {
    return (
      <IconButton label={label} onClick={copy} {...props}>
        {icon}
      </IconButton>
    );
  }
  return (
    <Button onClick={copy} {...props}>
      {children}
      <span className="sr-only">, {label}</span>
      {icon}
    </Button>
  );
}
