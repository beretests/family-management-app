import { describe, expect, it } from "vitest";
import { detectInstallGuide } from "@/lib/install-guidance";

const windows = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)";
const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)";
const linux = "Mozilla/5.0 (X11; Linux x86_64)";
const ios =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15";
const android = "Mozilla/5.0 (Linux; Android 13; Pixel) AppleWebKit/537.36";
const chrome = "Chrome/145.0.0.0 Safari/537.36";

describe("install guidance", () => {
  it.each([
    [windows + " " + chrome, "Chrome on Windows", "desktopChrome"],
    [windows + " " + chrome + " Edg/145.0", "Edge on Windows", "desktopEdge"],
    [windows + " Firefox/150.0", "Firefox on Windows", "windowsFirefox"],
    [linux + " " + chrome, "Chrome on Linux", "desktopChrome"],
    [
      "Mozilla/5.0 (X11; CrOS x86_64) " + chrome,
      "Chrome on ChromeOS",
      "desktopChrome",
    ],
    [mac + " Version/18.4 Safari/605.1", "Safari on macOS", "macSafari"],
    [mac + " " + chrome, "Chrome on macOS", "desktopChrome"],
    [
      ios + " Version/18.6 Mobile/15E148 Safari/604.1",
      "Safari on iPhone",
      "iosSafari",
    ],
    [
      ios + " CriOS/143 Mobile/15 Safari/604.1",
      "Chrome on iPhone",
      "iosChrome",
    ],
    [ios + " EdgiOS/145 Mobile/15 Safari/604.1", "Edge on iPhone", "iosEdge"],
    [
      ios + " FxiOS/145 Mobile/15 Safari/604.1",
      "Firefox on iPhone",
      "iosFirefox",
    ],
    [
      "Mozilla/5.0 (iPad; CPU OS 18 like Mac OS X) Version/18.0 Mobile/15 Safari/604.1",
      "Safari on iPad",
      "iosSafari",
    ],
    [android + " " + chrome, "Chrome on Android", "androidChrome"],
    [android + " " + chrome + " EdgA/145.0", "Edge on Android", "androidEdge"],
    [android + " Firefox/146.0", "Firefox on Android", "androidFirefox"],
    [
      android + " SamsungBrowser/28.0 " + chrome,
      "Samsung Internet on Android",
      "samsung",
    ],
  ])("recognizes %s", (userAgent, label, guide) => {
    expect(detectInstallGuide({ userAgent })).toEqual({
      label,
      guide,
      switchTo: null,
    });
  });

  it("distinguishes a desktop-mode iPad from Safari on a Mac", () => {
    const hints = {
      userAgent: mac + " Version/18.1 Safari/605.1",
      platform: "MacIntel",
    };
    expect(detectInstallGuide({ ...hints, maxTouchPoints: 5 }).guide).toBe(
      "iosSafari",
    );
    expect(detectInstallGuide({ ...hints, maxTouchPoints: 0 }).guide).toBe(
      "macSafari",
    );
  });

  it("can use low-entropy Edge hints with a reduced user agent", () => {
    expect(
      detectInstallGuide({
        userAgent: "Mozilla/5.0 Chrome/145.0",
        userAgentData: {
          platform: "Windows",
          brands: [{ brand: "Chromium" }, { brand: "Microsoft Edge" }],
        },
      }),
    ).toMatchObject({ label: "Edge on Windows", guide: "desktopEdge" });
  });

  it.each([
    [linux + " Firefox/150.0", "Chrome", "desktopChrome"],
    [mac + " Firefox/150.0", "Safari", "macSafari"],
    [ios + " Instagram 300.0", "Safari", "iosSafari"],
    [
      "Mozilla/5.0 (Linux; Android 13; wv) " + chrome,
      "Chrome",
      "androidChrome",
    ],
    [windows + " " + chrome + " OPR/80.0", "Edge", "desktopEdge"],
  ])(
    "suggests a browser on the same device for %s",
    (userAgent, switchTo, guide) => {
      expect(detectInstallGuide({ userAgent })).toMatchObject({
        switchTo,
        guide,
      });
    },
  );

  it("does not guess a platform from an unknown browser", () => {
    expect(detectInstallGuide({ userAgent: "" }).guide).toBeNull();
  });
});
