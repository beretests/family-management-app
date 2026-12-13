// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import manifest from "@/app/manifest";
import { config } from "@/proxy";

afterEach(() => vi.unstubAllEnvs());

describe("home screen metadata", () => {
  it.each([
    ["false", "Family Planner"],
    ["true", "Family Chore Hub"],
  ])("matches the rollout when ENABLE_FULL_APP is %s", (flag, name) => {
    vi.stubEnv("ENABLE_FULL_APP", flag);
    expect(manifest()).toMatchObject({
      id: "/",
      scope: "/",
      display: "standalone",
      start_url: "/schedule",
      name,
      shortcuts: [{ url: "/schedule" }, { url: "/groceries" }],
    });
  });

  it("ships correctly sized Android, maskable and Apple PNGs", () => {
    const icons = manifest().icons!;
    expect(icons.map((icon) => [icon.sizes, icon.purpose ?? "any"])).toEqual([
      ["192x192", "any"],
      ["512x512", "any"],
      ["512x512", "maskable"],
    ]);
    for (const { src, sizes } of [
      ...icons,
      { src: "/apple-touch-icon.png", sizes: "180x180" },
    ]) {
      const bytes = readFileSync(join("public", src));
      expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
      expect(bytes.readUInt32BE(16) + "x" + bytes.readUInt32BE(20)).toBe(sizes);
    }
  });

  it("serves metadata without sessions while preserving protected route checks", () => {
    const matches = (url: string) =>
      unstable_doesMiddlewareMatch({ config, url });
    for (const url of [
      "/manifest.webmanifest",
      "/apple-touch-icon.png",
      "/icon.svg",
      ...manifest().icons!.map((icon) => icon.src),
    ]) {
      expect(matches(url), url).toBe(false);
    }
    for (const url of [
      "/schedule",
      "/groceries",
      "/sign-in",
      "/callback",
      "/dashboard",
      "/manifest.webmanifest/private",
    ]) {
      expect(matches(url), url).toBe(true);
    }
  });
});
