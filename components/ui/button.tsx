import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/cn";

import { SmartLink, type SmartLinkProps } from "./smart-link";

const buttonStyles = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-2 rounded-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,scale] duration-(--dur-micro) ease-standard select-none active:scale-98 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100",
  {
    variants: {
      variant: {
        primary:
          "bg-yellow text-on-yellow hover:bg-[color-mix(in_srgb,var(--yellow)_88%,white)] active:bg-[color-mix(in_srgb,var(--yellow)_92%,black)]",
        secondary:
          "border border-line-strong bg-canvas text-ink hover:border-input hover:bg-surface-2",
        ghost: "text-muted hover:bg-surface-2 hover:text-ink",
      },
      size: { md: "h-10 px-4 text-[0.9375rem]", lg: "h-12 px-5 text-base" },
      iconOnly: { true: "px-0", false: "" },
    },
    compoundVariants: [
      { iconOnly: true, size: "md", class: "w-10" },
      { iconOnly: true, size: "lg", class: "w-12" },
    ],
    defaultVariants: { variant: "secondary", size: "md", iconOnly: false },
  },
);

type ButtonVariants = Omit<VariantProps<typeof buttonStyles>, "iconOnly">;

export type ButtonProps = ComponentPropsWithoutRef<"button"> &
  ButtonVariants & {
    /** Shows a spinner. The button keeps its width and ignores clicks. */
    loading?: boolean;
  };

export function Button({
  variant,
  size,
  loading = false,
  className,
  children,
  onClick,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={loading ? (event) => event.preventDefault() : onClick}
      className={cn(buttonStyles({ variant, size }), className)}
      {...props}
    >
      <span className={cn("inline-flex items-center gap-2", loading && "opacity-0")}>
        {children}
      </span>
      {loading && (
        <LoaderCircle aria-hidden className="absolute size-5 animate-spin" strokeWidth={1.5} />
      )}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: SmartLinkProps & ButtonVariants) {
  return <SmartLink className={cn(buttonStyles({ variant, size }), className)} {...props} />;
}

type IconButtonProps = ComponentPropsWithoutRef<"button"> &
  ButtonVariants & {
    /** Icon buttons have no visible text, so they always need a name. */
    label: string;
  };

export function IconButton({
  label,
  variant = "ghost",
  size,
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(buttonStyles({ variant, size, iconOnly: true }), className)}
      {...props}
    />
  );
}
