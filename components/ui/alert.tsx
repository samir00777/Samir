import { CircleAlert, CircleCheck, Info } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

const TONES = {
  info: { Icon: Info, color: "text-link", role: undefined },
  success: { Icon: CircleCheck, color: "text-success", role: "status" },
  error: { Icon: CircleAlert, color: "text-danger", role: "alert" },
} as const;

/** A message inside the page. Errors interrupt screen readers, the other tones wait. */
export function Alert({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  const { Icon, color, role } = TONES[tone];
  return (
    <div role={role} className="flex gap-3 rounded-sm border border-line-strong bg-surface-2 p-4">
      <Icon aria-hidden className={cn("mt-0.5 size-5 shrink-0", color)} strokeWidth={1.5} />
      <div className="min-w-0 type-small text-ink">{children}</div>
    </div>
  );
}
