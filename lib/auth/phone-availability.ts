import "server-only";
import { env } from "@/lib/env";

// Use only public provider configuration. Transient failures must not lock users out.
export async function phoneAvailability(): Promise<boolean | undefined> {
  try {
    const response = await fetch(
      env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/settings",
      {
        headers: { apikey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY },
        signal: AbortSignal.timeout(1800),
        next: { revalidate: 60 },
        redirect: "error",
      },
    );
    if (!response.ok) return;
    const data = await response.json();
    if (typeof data?.external?.phone === "boolean") return data.external.phone;
  } catch {
    return undefined;
  }
}
