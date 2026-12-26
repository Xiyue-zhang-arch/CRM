import { it, beforeEach, vi, expect } from "vitest";
import { bindPhone } from "./bindPhone";
const api = vi.hoisted(() => ({
  user: vi.fn(),
  limited: vi.fn(),
  updateUser: vi.fn(),
  getUser: vi.fn(),
  verifyOtp: vi.fn(),
  mfa: vi.fn(),
}));
vi.mock("@/lib/auth/server", () => ({ requireAuth: api.user, mfaEmDivida: api.mfa }));
vi.mock("@/lib/demo/config", () => ({ DEMO_EMAIL: "", isDemoModeEnabled: () => false }));
vi.mock("@/lib/auth/rate-limit", () => ({ authRateLimited: api.limited }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth: api }) }));
const phone = "13800000000";
beforeEach(() => {
  vi.resetAllMocks();
  api.user.mockResolvedValue({ id: "a" });
  api.getUser.mockResolvedValue({ data: { user: { id: "a" } } });
});
it("requires the signed-in user, no support session and no outstanding MFA", async () => {
  api.user.mockResolvedValueOnce({ id: "a", support: {} });
  expect(await bindPhone({ phone })).toBe("forbidden");
  api.mfa.mockResolvedValueOnce(true);
  expect(await bindPhone({ phone })).toBe("forbidden");
  api.getUser.mockResolvedValueOnce({ data: { user: { id: "b" } } });
  expect(await bindPhone({ phone })).toBe("forbidden");
  expect(api.updateUser).not.toHaveBeenCalled();
});
it("keeps existing verified phone and limits SMS requests", async () => {
  api.limited.mockResolvedValueOnce(true);
  expect(await bindPhone({ phone })).toBe("limited");
  api.getUser.mockResolvedValueOnce({
    data: { user: { id: "a", phone: "123", phone_confirmed_at: "2026-01-01" } },
  });
  expect(await bindPhone({ phone })).toBe("bound");
  expect(api.updateUser).not.toHaveBeenCalled();
});
it("binds only after phone_change verification", async () => {
  api.updateUser.mockResolvedValue({ error: null });
  expect(await bindPhone({ phone })).toBe("sent");
  expect(api.updateUser).toHaveBeenCalledWith({ phone: "+8613800000000" });
  api.verifyOtp
    .mockResolvedValueOnce({ error: {}, data: { user: null } })
    .mockResolvedValueOnce({ data: { user: { id: "a", phone_confirmed_at: "2026-01-01" } } });
  expect(await bindPhone({ phone, code: "123456" })).toBe("failed");
  expect(await bindPhone({ phone, code: "123456" })).toBe("verified");
  expect(api.verifyOtp).toHaveBeenCalledWith({
    type: "phone_change",
    phone: "+8613800000000",
    token: "123456",
  });
});
