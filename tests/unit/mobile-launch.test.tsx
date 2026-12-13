import { afterEach, describe, expect, it, vi } from "vitest";
import ProtectedAppLayout from "@/app/(app)/layout";
import { getFamilyContext } from "@/features/family/queries";

const getClaims = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { getClaims } }),
}));
vi.mock("@/features/family/queries", () => ({
  getFamilyContext: vi.fn(async () => ({
    currentMember: null,
    isKidMode: false,
  })),
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("mobile launch through the protected layout", () => {
  it("redirects a signed-out launch before loading family data", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.invalid");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "local-test");
    getClaims.mockResolvedValueOnce({ data: null, error: null });
    await expect(
      ProtectedAppLayout({ children: "Calendar" }),
    ).rejects.toMatchObject({
      digest: expect.stringContaining("/sign-in?next=%2Fdashboard"),
    });
    expect(getFamilyContext).not.toHaveBeenCalled();
  });

  it("renders the requested calendar when the existing session is valid", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.invalid");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "local-test");
    getClaims.mockResolvedValueOnce({
      data: { claims: { sub: "current-user" } },
      error: null,
    });
    const layout = await ProtectedAppLayout({ children: "Calendar" });
    expect(getFamilyContext).toHaveBeenCalledOnce();
    expect(layout.props.children).toBe("Calendar");
  });
});
