import * as z from "zod/mini";

import { isPostcode } from "./postcode";

export const DAYS = ["Weekday mornings", "Weekday afternoons", "Weekday evenings", "Weekends"];

const UK_MOBILE = /^(?:\+44\s?7\d{3}|07\d{3})[\s-]?\d{3}[\s-]?\d{3}$/;

/** The rules of PassDrive's booking form (src/lib/validation.ts), shortened to four fields. */
export const bookingSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(2, "Enter a name with at least 2 letters.")),
  mobile: z
    .string()
    .check(z.trim(), z.regex(UK_MOBILE, "Enter a UK mobile number like 07700 900123.")),
  postcode: z.string().check(
    z.trim(),
    z.refine((text) => isPostcode(text), "Enter a full UK postcode like SW1A 1AA."),
  ),
  days: z.array(z.string()).check(z.minLength(1, "Choose at least one time.")),
});

export type Booking = z.infer<typeof bookingSchema>;
