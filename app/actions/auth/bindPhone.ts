"use server";
import { requireAuth, mfaEmDivida } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { loginPhoneSchema } from "@/lib/auth/schemas";
import { authRateLimited } from "@/lib/auth/rate-limit";
import { DEMO_EMAIL, isDemoModeEnabled } from "@/lib/demo/config";
import { z } from "zod";

export async function bindPhone(input: { phone: string; code?: string }) {
  const user = await requireAuth();
  if (
    user.support ||
    (isDemoModeEnabled() && user.email.toLowerCase() === DEMO_EMAIL.toLowerCase()) ||
    (await mfaEmDivida())
  )
    return "forbidden";
  const parsed = z
    .object({
      phone: loginPhoneSchema,
      code: z
        .string()
        .trim()
        .regex(/^\d{6,10}$/)
        .optional(),
    })
    .safeParse(input);
  if (!parsed.success) return "invalid";
  const { phone, code } = parsed.data;
  const limited = await authRateLimited(
    code ? "phone_confirm" : "phone_request",
    user.id,
    code ? { id: 6, ip: 30, windowSec: 600 } : { id: 3, ip: 12, windowSec: 3600 },
  );
  if (limited) return "limited";
  const client = await createClient();
  const {
    data: { user: account },
  } = await client.auth.getUser();
  if (!account || account.id !== user.id) return "forbidden";
  if (account.phone_confirmed_at && account.phone) return "bound";
  if (code) {
    const result = await client.auth.verifyOtp({ phone, token: code, type: "phone_change" });
    if (result.error || result.data.user?.id !== user.id || !result.data.user.phone_confirmed_at)
      return "failed";
    return "verified";
  }
  const result = await client.auth.updateUser({ phone });
  return result.error ? "unavailable" : "sent";
}
