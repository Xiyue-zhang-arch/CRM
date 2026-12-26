import "server-only";
import { getRequestPool } from "@/lib/agent-engine/db/request-pool";
import { canonicalPhone, type LoginInput } from "./schemas";

// No lookup endpoint. Only the server action sees the resolved address.
// CRM contacts, display names and editable metadata are never authentication identities.
export async function resolveLoginIdentity(input: LoginInput) {
  if (!input.method || input.method === "email") return { email: input.email };
  const phone = input.method === "phone";
  const key = phone ? canonicalPhone(input.email).slice(1) : input.email;
  const { rows } = await getRequestPool().query<{ email: string | null; phone: string | null }>(
    phone
      ? `select email,phone from auth.users
   where deleted_at is null and phone_confirmed_at is not null
   and phone in ($1::text,'+'||$1::text) limit 2`
      : `select email,null::text as phone from auth.users
   where deleted_at is null and email_confirmed_at is not null
   and lower(split_part(email,'@',1))=lower($1::text) limit 2`,
    [key],
  );
  const match = rows[0];
  if (rows.length !== 1 || !match) return null;
  // Authenticate a phone against the provider's own phone identity; use the
  // canonical email as the shared failed-password budget across all three modes.
  return phone ? { phone: "+" + key, email: match.email } : { email: match.email };
}
