"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { type Booking, bookingSchema, DAYS } from "@/lib/booking";

/** PassDrive's booking form with fewer fields. It checks everything and sends nothing. */
export function BookingForm() {
  const [passed, setPassed] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Booking>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { name: "", mobile: "", postcode: "", days: [] },
  });

  const submit = handleSubmit(
    () => setPassed(true),
    () => setPassed(false),
  );
  const daysError = errors.days?.message;

  return (
    <form
      noValidate
      aria-label="Booking form"
      onSubmit={(event) => void submit(event)}
      onChange={() => setPassed(false)}
      className="flex flex-col gap-5"
    >
      <TextField
        id="demo-name"
        label="Name"
        autoComplete="off"
        error={errors.name?.message}
        {...register("name")}
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <TextField
          id="demo-mobile"
          label="UK mobile"
          type="tel"
          placeholder="07700 900123"
          autoComplete="off"
          error={errors.mobile?.message}
          {...register("mobile")}
        />
        <TextField
          id="demo-booking-postcode"
          label="Postcode"
          placeholder="SW1A 1AA"
          autoComplete="off"
          error={errors.postcode?.message}
          {...register("postcode")}
        />
      </div>
      <fieldset aria-describedby={daysError && "demo-days-error"} className="flex flex-col gap-2">
        <legend className="mb-1 type-small font-medium text-ink">Best times</legend>
        <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
          {DAYS.map((day) => (
            <label
              key={day}
              className="flex min-h-11 cursor-pointer items-center gap-3 type-small text-ink"
            >
              <input
                type="checkbox"
                value={day}
                className="size-5 accent-(--link)"
                {...register("days")}
              />
              {day}
            </label>
          ))}
        </div>
        {daysError && (
          <p id="demo-days-error" className="flex items-start gap-1.5 type-small text-danger">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
            {daysError}
          </p>
        )}
      </fieldset>
      <div>
        <Button type="submit" variant="primary">
          Check the booking
        </Button>
      </div>
      {passed && (
        <Alert tone="success">Every field is right. This is a demo, so nothing was sent.</Alert>
      )}
    </form>
  );
}
