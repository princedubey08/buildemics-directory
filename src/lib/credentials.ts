import { z } from "zod";

export const credentialsSchema = z.object({
  email: z.email().trim().toLowerCase().max(254),
  password: z.string().min(8).refine(value => Buffer.byteLength(value) <= 72),
});
