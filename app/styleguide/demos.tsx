"use client";

import { Search } from "lucide-react";
import { useState } from "react";

import { Button, IconButton } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { Tabs } from "@/components/ui/tabs";
import { Tooltip } from "@/components/ui/tooltip";
import { REASONS } from "@/lib/contact";
import { showToast } from "@/lib/toast";

export function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        onClick={(event) => {
          event.currentTarget.focus();
          setOpen(true);
        }}
      >
        Open dialog
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} label="Example dialog">
        <div className="flex flex-col items-start gap-4 p-6">
          <h2 className="type-heading">Example dialog</h2>
          <p className="text-muted">Focus stays inside until it closes. Esc closes it too.</p>
          <Button variant="primary" onClick={() => setOpen(false)}>
            Close dialog
          </Button>
        </div>
      </Dialog>
    </>
  );
}

export function FeedbackDemo() {
  return (
    <>
      <Button onClick={() => showToast("Email copied")}>Show toast</Button>
      <Tooltip content="Search (Ctrl K)">
        <IconButton label="Search">
          <Search aria-hidden className="size-5" strokeWidth={1.5} />
        </IconButton>
      </Tooltip>
    </>
  );
}

export function FormDemo() {
  return (
    <form className="grid gap-6 md:grid-cols-2" onSubmit={(event) => event.preventDefault()}>
      <TextField id="demo-name" label="Name" autoComplete="off" />
      <TextField id="demo-company" label="Company" optional autoComplete="off" />
      <TextField
        id="demo-email"
        label="Email"
        type="email"
        defaultValue="samir@"
        autoComplete="off"
        error="Enter a full email address, like name@example.com."
      />
      <SelectField id="demo-reason" label="Reason" options={REASONS} />
      <div className="md:col-span-2">
        <TextAreaField id="demo-message" label="Message" hint="At least 20 characters." />
      </div>
    </form>
  );
}

export function TabsDemo() {
  return (
    <div className="rounded-md border border-line-strong bg-surface">
      <Tabs
        label="Example tabs"
        listClassName="border-b border-line"
        items={["Models", "Views", "Tests"].map((name) => ({
          id: name.toLowerCase(),
          label: name,
          content: <p className="p-4 text-muted">{name} panel. Arrow keys move between tabs.</p>,
        }))}
      />
    </div>
  );
}
