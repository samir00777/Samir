"use client";

import { type ReactNode, useEffect, useState } from "react";
import { flushSync } from "react-dom";

import { EmailLink, EmailText } from "@/components/ui/email";
import { SmartLink } from "@/components/ui/smart-link";
import type { EmailParts } from "@/lib/email";

const chip =
  "inline-flex min-h-9 items-center rounded-sm border border-line-strong px-3 type-small text-ink transition-colors duration-(--dur-micro) hover:border-input hover:bg-surface-2 pointer-coarse:min-h-11 print:min-h-0 print:border-0 print:px-0";

const plain = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

/** Contact chips. The phone number shows on request, and always on paper. */
export function ResumeContacts({
  phone,
  email,
  links,
}: {
  phone: string[];
  email: EmailParts;
  links: string[];
}) {
  const [showPhone, setShowPhone] = useState(false);

  useEffect(() => {
    // The page is printed as it looks right now, so the number has to be there at once.
    const reveal = () => flushSync(() => setShowPhone(true));
    window.addEventListener("beforeprint", reveal);
    return () => window.removeEventListener("beforeprint", reveal);
  }, []);

  const items: ReactNode[] = [
    showPhone ? (
      <a key="phone" href={`tel:${phone.join("")}`} className={chip}>
        {phone.join(" ")}
      </a>
    ) : (
      <button key="phone" type="button" onClick={() => setShowPhone(true)} className={chip}>
        Show phone
      </button>
    ),
    <EmailLink key="email" email={email} className={chip}>
      <EmailText email={email} />
    </EmailLink>,
    ...links.map((url) => (
      <SmartLink key={url} href={url} className={chip}>
        <span className="wrap-anywhere">{plain(url)}</span>
      </SmartLink>
    )),
  ];

  return (
    <ul aria-label="Contact" className="flex flex-wrap gap-2 print:gap-x-4 print:gap-y-0">
      {items.map((item, index) => (
        <li key={index} className="flex max-w-full">
          {item}
        </li>
      ))}
    </ul>
  );
}
