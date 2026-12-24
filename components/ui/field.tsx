import { ChevronDown, CircleAlert } from "lucide-react";
import type { ComponentPropsWithRef } from "react";

import { cn } from "@/lib/cn";

const control =
  "w-full rounded-sm border border-input bg-surface-2 px-3.5 text-base text-ink transition-colors duration-(--dur-micro) placeholder:text-subtle hover:border-muted aria-invalid:border-danger";

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
}

/** Ids of the hint and error, so the control can point at them. */
const describedBy = ({ id, hint, error }: FieldProps) =>
  cn(hint && `${id}-hint`, error && `${id}-error`) || undefined;

function FieldFrame({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: FieldProps & { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="type-small font-medium text-ink">
        {label}
        {optional && <span className="font-normal text-subtle"> (optional)</span>}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="type-small text-subtle">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="flex items-start gap-1.5 type-small text-danger">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
          {error}
        </p>
      )}
    </div>
  );
}

function split<Props extends FieldProps>({ id, label, hint, error, optional, ...rest }: Props) {
  const field = { id, label, hint, error, optional };
  const aria = {
    id,
    "aria-describedby": describedBy(field),
    "aria-invalid": error ? true : undefined,
  };
  return { field, aria, rest };
}

export function TextField(props: FieldProps & ComponentPropsWithRef<"input">) {
  const { field, aria, rest } = split(props);
  return (
    <FieldFrame {...field}>
      <input {...aria} {...rest} className={cn(control, "h-12")} />
    </FieldFrame>
  );
}

export function TextAreaField(props: FieldProps & ComponentPropsWithRef<"textarea">) {
  const { field, aria, rest } = split(props);
  return (
    <FieldFrame {...field}>
      <textarea rows={5} {...aria} {...rest} className={cn(control, "min-h-32 resize-y py-3")} />
    </FieldFrame>
  );
}

export function SelectField({
  options,
  ...props
}: FieldProps &
  ComponentPropsWithRef<"select"> & { options: readonly { value: string; label: string }[] }) {
  const { field, aria, rest } = split(props);
  return (
    <FieldFrame {...field}>
      <span className="relative block">
        <select {...aria} {...rest} className={cn(control, "h-12 appearance-none pr-10")}>
          {options.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-subtle"
          strokeWidth={1.5}
        />
      </span>
    </FieldFrame>
  );
}
