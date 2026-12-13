import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(1024),
});

export function getLoginDestination(admin: unknown, paidPartner: boolean): string | null {
  if (admin === true) return "/dashboard";
  if (paidPartner) return "/partner-dashboard";
  return null;
}