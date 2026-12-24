import { ArrowRight, ArrowUpRight, FileCode, Lock } from "lucide-react";

import { cn } from "@/lib/cn";
import { describeReceipt } from "@/lib/receipt";
import type { Receipt as ReceiptData } from "@/types/content";

import { SmartLink } from "./smart-link";
import { Tooltip } from "./tooltip";

const icon = { "aria-hidden": true, strokeWidth: 1.5, className: "size-3.5 shrink-0" } as const;

/** The link beside a claim that leads to its proof. Private code says so instead of linking. */
export function Receipt({ receipt, className }: { receipt: ReceiptData; className?: string }) {
  const { kind, source } = describeReceipt(receipt);
  const style = cn("inline-flex max-w-full items-center gap-1.5 text-left type-mono", className);

  if (receipt.url === null) {
    return (
      <span className={cn(style, "text-subtle")}>
        <Lock {...icon} />
        <span className="wrap-anywhere">
          {receipt.label} · private repo · walkthrough on request
        </span>
      </span>
    );
  }

  const Arrow = kind === "internal" ? ArrowRight : ArrowUpRight;
  return (
    <Tooltip content={source}>
      <SmartLink
        href={receipt.url}
        className={cn(
          style,
          "min-h-6 rounded-[2px] text-link decoration-1 underline-offset-4 hover:underline",
        )}
      >
        <FileCode {...icon} />
        <span className="wrap-anywhere">
          {receipt.label} · {receipt.path}
          <Arrow {...icon} className="ml-1.5 inline size-3.5 align-text-bottom" />
        </span>
      </SmartLink>
    </Tooltip>
  );
}
