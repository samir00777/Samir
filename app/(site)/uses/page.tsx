import { PageHeader } from "@/components/ui/page-header";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

const { title, description, lead, items } = getContent("pages").uses;

export const metadata = pageMetadata({ title, description, path: "/uses" });

export default function UsesPage() {
  return (
    <div className="container-site pb-20 lg:pb-28">
      <PageHeader title={title} lead={lead} />
      <dl className="border-t border-line-strong">
        {items.map(({ name, what }) => (
          <div
            key={name}
            className="grid gap-x-6 gap-y-1 border-b border-line-strong py-5 md:grid-cols-2"
          >
            <dt className="font-medium">{name}</dt>
            <dd className="text-muted">{what}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
