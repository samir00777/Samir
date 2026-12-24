"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { EmailLink } from "@/components/ui/email";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { track } from "@/lib/analytics";
import {
  type ContactField,
  type ContactForm as Values,
  contactSchema,
  REASONS,
  sendContact,
} from "@/lib/contact";
import type { EmailParts } from "@/lib/email";

const EMPTY: Values = {
  name: "",
  email: "",
  company: "",
  reason: "internship",
  message: "",
  website: "",
};

export function ContactForm({ email }: { email: EmailParts }) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [problem, setProblem] = useState<"failed" | { limited: string } | null>(null);
  const shownAt = useRef(0);
  const thanks = useRef<HTMLDivElement>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(contactSchema), defaultValues: EMPTY });

  useEffect(() => {
    shownAt.current = performance.now();
  }, []);

  useEffect(() => {
    if (sentTo) thanks.current?.focus();
  }, [sentTo]);

  const send = async (values: Values) => {
    setProblem(null);
    const result = await sendContact(values, performance.now() - shownAt.current);
    if (result.status === "sent") {
      track("contact_sent");
      setSentTo(values.name);
    } else if (result.status === "invalid") {
      for (const [index, [field, message]] of Object.entries(result.fields).entries()) {
        setError(field as ContactField, { message }, { shouldFocus: index === 0 });
      }
    } else {
      setProblem(result.status === "limited" ? { limited: result.message } : "failed");
    }
  };

  if (sentTo) {
    return (
      <div ref={thanks} tabIndex={-1} className="outline-none">
        <Alert tone="success">Thanks, {sentTo}. Your message is in my inbox.</Alert>
      </div>
    );
  }

  return (
    <form
      noValidate
      aria-label="Contact form"
      onSubmit={(event) => void handleSubmit(send)(event)}
      className="flex flex-col gap-6"
    >
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <TextField
          id="name"
          label="Name"
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />
        <TextField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <TextField
          id="company"
          label="Company"
          optional
          autoComplete="organization"
          error={errors.company?.message}
          {...register("company")}
        />
        <SelectField
          id="reason"
          label="Reason"
          options={REASONS}
          error={errors.reason?.message}
          {...register("reason")}
        />
      </div>
      <TextAreaField
        id="message"
        label="Message"
        hint="At least 20 characters."
        rows={6}
        error={errors.message?.message}
        {...register("message")}
      />
      {/* A trap for bots. People never see it, and it is not announced. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>
      {problem && (
        <Alert tone="error">
          {problem === "failed" ? (
            <>
              That didn’t go through. Try again, or{" "}
              <EmailLink email={email} className="text-link underline underline-offset-4">
                email me directly
              </EmailLink>
              .
            </>
          ) : (
            problem.limited
          )}
        </Alert>
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button type="submit" variant="primary" size="lg" loading={isSubmitting}>
          Send message
        </Button>
        <p className="type-small text-subtle">I’ll use your email only to reply.</p>
      </div>
    </form>
  );
}
