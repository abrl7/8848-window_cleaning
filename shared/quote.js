// Quote form options and validation, used by both the browser (instant feedback)
// and the Express API (the check that actually counts).
import { z } from "zod";
import { services } from "./site.js";

export const propertyTypes = [
  "House",
  "Townhouse",
  "Condo unit",
  "Storefront",
  "Office",
  "High-rise building",
  "Other",
];

export const scopes = [
  { value: "outside", label: "Outside only" },
  { value: "inside", label: "Inside only" },
  { value: "both", label: "Inside and outside" },
];

export const extras = ["Screens", "Tracks and sills", "Eavestroughs", "Skylights", "Solar panels"];

export const windowCounts = ["Under 10", "10–20", "20–35", "35+", "Not sure"];

export const timeSlots = ["Morning", "Afternoon", "Any time"];

export const contactMethods = ["Phone", "Text", "Email"];

// Ontario postal codes start with K, L, M, N or P.
const ontarioPostal = /^[KLMNP]\d[A-Z] ?\d[A-Z]\d$/i;

export const quoteSchema = z.object({
  services: z
    .array(z.enum(services.map((s) => s.slug), { error: "Pick services from the list." }), {
      error: "Pick at least one service.",
    })
    .min(1, "Pick at least one service."),
  propertyType: z.enum(propertyTypes, { error: "Choose a property type." }),
  storeys: z.coerce.number().int().min(1, "Enter at least 1.").max(80, "Enter 80 or fewer.").optional(),
  windowCount: z.enum(windowCounts).optional(),
  scope: z.enum(["outside", "inside", "both"], { error: "Choose inside, outside or both." }),
  extras: z.array(z.enum(extras)).default([]),

  address: z.string({ error: "Enter the street address." }).trim().min(5, "Enter the street address."),
  city: z.string({ error: "Enter the city." }).trim().min(2, "Enter the city."),
  postalCode: z
    .string({ error: "Enter your postal code." })
    .trim()
    .regex(ontarioPostal, "Enter an Ontario postal code, like M5V 2T6.")
    .transform((v) => v.toUpperCase().replace(/^(...)\s?(...)$/, "$1 $2")),
  preferredDate: z.iso.date({ error: "Enter a valid date." }).optional(),
  preferredTime: z.enum(timeSlots).optional(),

  name: z.string({ error: "Enter your name." }).trim().min(2, "Enter your name."),
  email: z.email({ error: "Enter a valid email address." }),
  phone: z
    .string({ error: "Enter a 10-digit phone number." })
    .trim()
    .refine((v) => v.replace(/\D/g, "").length >= 10, "Enter a 10-digit phone number."),
  contactMethod: z.enum(contactMethods),
  notes: z.string().trim().max(2000, "Keep notes under 2000 characters.").optional(),
  consent: z.literal(true, { error: "Please agree so we can contact you about this quote." }),
});

/** Turn form data into a plain object: multi-value fields become arrays, empty strings are dropped. */
export function formDataToObject(formData) {
  const multi = new Set(["services", "extras"]);
  const out = {};
  for (const key of new Set(formData.keys())) {
    if (multi.has(key)) {
      out[key] = formData.getAll(key).map(String);
    } else if (key === "consent") {
      out[key] = formData.get(key) === "on";
    } else {
      const v = String(formData.get(key) ?? "").trim();
      if (v !== "") out[key] = v;
    }
  }
  out.services ??= [];
  out.extras ??= [];
  out.consent ??= false;
  return out;
}

/** First error message per field, from a failed safeParse. */
export function fieldErrors(zodError) {
  const errors = {};
  for (const issue of zodError.issues) {
    const key = issue.path[0];
    if (key !== undefined && errors[key] === undefined) errors[key] = issue.message;
  }
  return errors;
}

// Photo upload rules. The browser uses them for friendly messages; the server enforces them.
// The browser shrinks each photo (to maxSide pixels, as JPEG) before sending it, because
// Vercel refuses any request bigger than 4.5 MB. The server still checks every byte.
export const photoRules = {
  maxFiles: 5,
  maxPickBytes: 30 * 1024 * 1024, // largest original the picker accepts (before shrinking)
  maxSide: 1600, // longest side after shrinking, in pixels: plenty to judge windows
  maxBytes: 3 * 1024 * 1024, // per photo as sent (a shrunk photo is usually 200–600 KB)
  maxTotalBytes: 4 * 1024 * 1024, // all photos together, safely under Vercel's 4.5 MB
  // What the file picker offers. The server ignores this and checks the actual file contents.
  accept: "image/jpeg,image/png,image/webp,image/heic,image/heif",
};

// What the live estimate needs: just the job details, all optional because the visitor
// may still be filling in the form. Note what's NOT here: any price. Prices are only
// ever calculated by the server.
export const estimateInputSchema = z.object({
  services: z.array(z.enum(services.map((s) => s.slug))).max(10).default([]),
  propertyType: z.enum(propertyTypes).optional(),
  storeys: z.coerce.number().int().min(1).max(80).optional(),
  windowCount: z.enum(windowCounts).optional(),
  scope: z.enum(["outside", "inside", "both"]).optional(),
  extras: z.array(z.enum(extras)).max(10).default([]),
});
