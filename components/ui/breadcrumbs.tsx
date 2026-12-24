import { SmartLink } from "./smart-link";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-2 type-mono text-subtle">
        {items.map(({ label, href }, index) => (
          <li key={label} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden>/</span>}
            {href ? (
              <SmartLink
                href={href}
                className="inline-flex min-h-6 items-center rounded-[2px] text-link underline-offset-4 hover:underline"
              >
                {label}
              </SmartLink>
            ) : (
              <span aria-current="page" className="text-muted">
                {label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
