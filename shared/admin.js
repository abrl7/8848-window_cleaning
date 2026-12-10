import { z } from "zod";

// Used by the login page and the server, so both agree on what a valid login looks like.
export const loginSchema = z.object({
  email: z.email({ error: "Enter your email address." }),
  // The max stops someone sending a 10 MB "password" to make our server hash it.
  password: z.string({ error: "Enter your password." }).min(1, "Enter your password.").max(200, "That password is too long."),
});

// Where a quote request is in the sales process. The order here is the order on the dashboard.
// (Must match the check constraint in server/migrations/003_quote_status_rules.sql.)
export const quoteStatuses = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "quoted", label: "Quoted" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
];
const statusValues = quoteStatuses.map((s) => s.value);

// Query string for the list: /api/admin/quotes?status=new&page=2
// Everything in a URL arrives as text, so z.coerce turns "2" into 2.
export const quoteListQuery = z.object({
  status: z.enum(statusValues).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
});

// The :id in /api/admin/quotes/:id
export const quoteIdParam = z.coerce.number().int().positive().max(2_147_483_647);

// The :photoId in /api/admin/quotes/:id/photos/:photoId (photo ids are random UUIDs).
export const photoIdParam = z.uuid();

// Body for changing a quote's status.
export const quoteStatusUpdate = z.object({
  status: z.enum(statusValues, { error: "Pick a status from the list." }),
});
