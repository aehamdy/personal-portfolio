import { z } from "zod";

import { ADMIN_PASSWORD_MAX_LENGTH } from "@/features/admin/constants/admin.constants";

export const adminLoginSchema = z
  .object({
    email: z.string().trim().email().max(254),
    password: z.string().min(1).max(ADMIN_PASSWORD_MAX_LENGTH),
  })
  .strict();

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
