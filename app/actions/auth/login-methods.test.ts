import { beforeEach, expect, it, vi } from "vitest";
import { signInWithPassword } from "./signInWithPassword";
import { loginSchema } from "@/lib/auth/schemas";
const mocks = vi.hoisted(() => ({
  query: vi.fn(),
  signIn: vi.fn(),
  failed: vi.fn(),
  limited: vi.fn(),
  blocked: vi.fn(),
  redirect: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/agent-engine/db/request-pool", () => ({
  getRequestPool: () => ({ query: mocks.query }),
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      signInWithPassword: mocks.signIn,
      mfa: {
        listFactors: async () => ({ data: { totp: [{ id: "factor", status: "verified" }] } }),
      },
    },
  }),
}));
vi.mock("@/lib/audit", () => ({ audit: vi.fn(), hashEmail: vi.fn() }));
vi.mock("@/lib/auth/rate-limit", () => ({
  AUTH_LIMITS: { login: {} },
  authRateLimited: mocks.limited,
  contaBloqueadaPorFalhas: mocks.blocked,
  registrarFalhaDeLogin: mocks.failed,
}));
const password = "test-only-password";
const email = "sales@example.invalid";
const username = { method: "username" as const, email: "Sales", password };
beforeEach(() => {
  vi.resetAllMocks();
  mocks.query.mockResolvedValue({ rows: [{ email }] });
  mocks.signIn.mockResolvedValue({ data: { user: { id: "u" } } });
});
it("keeps email sign-in independent of the lookup database", async () => {
  expect((await signInWithPassword({ email, password })).error).toBe("mfa_required");
  expect(mocks.query).not.toHaveBeenCalled();
  expect(mocks.signIn).toHaveBeenCalledWith({ email, password });
});
it("normalizes verified usernames, preserves MFA and never returns the address", async () => {
  expect(await signInWithPassword(username)).toEqual({
    ok: false,
    error: "mfa_required",
    challengeId: "factor",
  });
  expect(mocks.query).toHaveBeenCalledWith(
    expect.stringContaining("email_confirmed_at is not null"),
    ["Sales"],
  );
  expect(mocks.signIn).toHaveBeenCalledWith({ email, password });
  expect(mocks.redirect).not.toHaveBeenCalled();
});
it("rejects collisions, unknown and unavailable identities uniformly", async () => {
  mocks.query
    .mockResolvedValueOnce({ rows: [{ email }, { email: "sales@other.invalid" }] })
    .mockResolvedValueOnce({ rows: [] })
    .mockRejectedValueOnce(new Error("offline"));
  for (let i = 0; i < 3; i++)
    expect((await signInWithPassword(username)).error).toBe("invalid_credentials");
  expect(mocks.signIn).not.toHaveBeenCalled();
});
it("uses verified phone and counts failures against the same account", async () => {
  mocks.signIn.mockResolvedValueOnce({ data: { user: null }, error: { message: "wrong" } });
  await signInWithPassword({ method: "phone", email: "138 0000 0000", password });
  expect(mocks.query).toHaveBeenCalledWith(
    expect.stringContaining("phone_confirmed_at is not null"),
    ["8613800000000"],
  );
  expect(mocks.signIn).toHaveBeenCalledWith({ phone: "+8613800000000", password });
  expect(mocks.failed).toHaveBeenCalledWith(email, {});
});
it("denies requests before lookup on IP ban, before authentication on account ban", async () => {
  mocks.limited.mockResolvedValueOnce(true);
  expect((await signInWithPassword(username)).error).toBe("rate_limited");
  expect(mocks.query).not.toHaveBeenCalled();
  mocks.blocked.mockResolvedValueOnce(true);
  expect((await signInWithPassword(username)).error).toBe("rate_limited");
  expect(mocks.signIn).not.toHaveBeenCalled();
});
it("checks the selected identifier format", () => {
  expect(loginSchema.safeParse({ email: "sales", password }).success).toBe(false);
  expect(loginSchema.safeParse({ email, password, method: "username" }).success).toBe(false);
  expect(loginSchema.safeParse({ email: "1234", password, method: "phone" }).success).toBe(false);
  expect(
    loginSchema.safeParse({ email: "+1 (202) 555-0100", password, method: "phone" }).success,
  ).toBe(true);
});
