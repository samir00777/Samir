import type { Metadata } from "next";

import { PageHeader } from "@/components/ui/page-header";
import { getContent } from "@/lib/content";

const { title, description, lead } = getContent("pages").now;

export const metadata: Metadata = { title, description };

export default function NowPage() {
  const { updated, items } = getContent("now");
  return (
    <div className="container-site pb-20 lg:pb-28">
      <PageHeader title={title} lead={lead}>
        <p className="type-mono text-subtle">Updated {updated}</p>
      </PageHeader>
      <ul className="border-t border-line-strong">
        {items.map((item) => (
          <li key={item} className="border-b border-line-strong py-6 type-heading font-medium">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
