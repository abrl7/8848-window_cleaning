import { z } from "zod";

// Used by the login page and the server, so both agree on what a valid login looks like.
export const loginSchema = z.object({
  email: z.email({ error: "Enter your email address." }),
  // The max stops someone sending a 10 MB "password" to make our server hash it.
  password: z.string({ error: "Enter your password." }).min(1, "Enter your password.").max(200, "That password is too long."),
});
