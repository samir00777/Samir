"use client";

import dynamic from "next/dynamic";
import { type ComponentType, useState } from "react";

import { Receipt } from "@/components/ui/receipt";
import { Tabs } from "@/components/ui/tabs";
import type { ReactDemo } from "@/types/content";

import { ConsentPanel } from "./consent-panel";
import { PostcodeChecker } from "./postcode-checker";

const COMPONENTS: Record<ReactDemo["id"], ComponentType> = {
  postcode: PostcodeChecker,
  consent: ConsentPanel,
  // The form libraries are the largest part, so they wait until someone opens the tab.
  booking: dynamic(() => import("./booking-form").then((file) => file.BookingForm), {
    ssr: false,
    loading: () => <p className="min-h-96 type-small text-muted">Loading the form…</p>,
  }),
};

/** One tab per component: the working thing on the left, how it is made on the right. */
export function Demos({ demos }: { demos: ReactDemo[] }) {
  const [active, setActive] = useState(demos[0]?.id ?? "postcode");
  const [opened, setOpened] = useState([active]);

  const open = (id: string) => {
    const demo = demos.find((item) => item.id === id);
    if (!demo) return;
    setActive(demo.id);
    setOpened((before) => (before.includes(demo.id) ? before : [...before, demo.id]));
  };

  return (
    <div className="overflow-hidden rounded-lg border border-line-strong bg-surface">
      <Tabs
        label="React components"
        active={active}
        onSelect={open}
        listClassName="border-b border-line-strong px-1 sm:px-3"
        tabClassName="after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-yellow after:opacity-0 aria-selected:after:opacity-100"
        items={demos.map(({ id, name, what, uses, receipt }) => {
          const Component = COMPONENTS[id];
          return {
            id,
            label: name,
            content: (
              <div className="grid grid-cols-1 lg:min-h-88 lg:grid-cols-[7fr_5fr]">
                <div className="min-w-0 p-5 sm:p-8">{opened.includes(id) && <Component />}</div>
                <div className="flex min-w-0 flex-col gap-4 border-t border-line-strong p-5 sm:p-8 lg:border-t-0 lg:border-l">
                  <h3 className="type-heading">{name}</h3>
                  <p className="text-muted">{what}</p>
                  <ul className="flex flex-col gap-2 type-small text-muted">
                    {uses.map((line) => (
                      <li key={line} className="flex gap-2.5">
                        <span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-input" />
                        {line}
                      </li>
                    ))}
                  </ul>
                  <Receipt receipt={receipt} className="mt-auto" />
                </div>
              </div>
            ),
          };
        })}
      />
    </div>
  );
}
