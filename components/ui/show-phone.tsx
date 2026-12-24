"use client";

import { Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button, ButtonLink } from "./button";

/**
 * The number appears only when a person asks for it. It travels in pieces, so simple scrapers
 * never see it whole.
 */
export function ShowPhone({ parts }: { parts: string[] }) {
  const [shown, setShown] = useState(false);
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (shown) box.current?.querySelector("a")?.focus();
  }, [shown]);

  const icon = <Phone aria-hidden className="size-4" strokeWidth={1.5} />;
  return (
    <span ref={box} className="inline-flex">
      {shown ? (
        <ButtonLink href={`tel:${parts.join("")}`}>
          {icon}
          {parts.join(" ")}
        </ButtonLink>
      ) : (
        <Button onClick={() => setShown(true)}>
          {icon}
          Show phone
        </Button>
      )}
    </span>
  );
}
