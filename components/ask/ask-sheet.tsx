"use client";

import { X } from "lucide-react";
import { useState } from "react";

import { Button, IconButton } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

import { type AskCopy, AskPanel } from "./ask-panel";

/** On a phone the assistant gets the whole screen, so the keyboard does not cover the answer. */
export function AskSheet({ copy, title }: { copy: AskCopy; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        size="lg"
        onClick={(event) => {
          event.currentTarget.focus();
          setOpen(true);
        }}
      >
        Ask a question
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} label={title} placement="sheet">
        <div className="flex flex-col gap-6 p-5">
          <div className="flex items-center justify-between gap-4">
            <h3 className="type-heading">{title}</h3>
            <IconButton label="Close" onClick={() => setOpen(false)}>
              <X aria-hidden className="size-5" strokeWidth={1.5} />
            </IconButton>
          </div>
          <AskPanel copy={copy} />
        </div>
      </Dialog>
    </>
  );
}
