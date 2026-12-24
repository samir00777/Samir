import { cn } from "@/lib/cn";

import { SmartLink, type SmartLinkProps } from "./smart-link";

/** A link inside running text. */
export function TextLink({ className, ...props }: SmartLinkProps) {
  return (
    <SmartLink
      className={cn(
        "rounded-[2px] text-link underline decoration-1 underline-offset-4 hover:decoration-2",
        className,
      )}
      {...props}
    />
  );
}
