import type { ReactNode } from "react";

/** Opens a page: its title and one line that says what it is for. */
export function PageHeader({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col items-start gap-5 pt-12 pb-10 lg:pt-20 lg:pb-14">
      <h1 className="type-display-l">{title}</h1>
      {lead && <p className="max-w-[56ch] type-body-l text-muted">{lead}</p>}
      {children}
    </header>
  );
}
