// These hints choose help text only. The browser decides whether it can install.
type BrowserHints = {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
  userAgentData?: {
    platform?: string;
    brands?: readonly { brand: string }[];
  };
};

export const installGuides = {
  desktopChrome: {
    label: "Chrome on a computer",
    steps: [
      "Click the Install icon in the address bar.",
      "If it’s missing, open the three-dot menu and choose Cast, save, and share → Install page as app.",
      "Confirm the name and click Install.",
    ],
  },
  desktopEdge: {
    label: "Edge on a computer",
    steps: [
      "Click the App available icon in the address bar.",
      "If it’s missing, open Settings and more (…) → More tools → Apps → Install this site as an app.",
      "Click Install to open your calendar in its own window.",
    ],
  },
  macSafari: {
    label: "Safari on macOS",
    steps: [
      "In Safari on macOS Sonoma 14 or later, choose File → Add to Dock.",
      "Check the app name and click Add.",
      "Open the app from your Dock.",
    ],
  },
  windowsFirefox: {
    label: "Firefox on Windows",
    steps: [
      "Click the web apps button in Firefox’s address bar.",
      "Open the app from the Windows taskbar or Start menu.",
      "If the button is missing, update Firefox or open this site in Edge.",
    ],
  },
  iosSafari: {
    label: "Safari on iPhone or iPad",
    steps: [
      "Tap Share in Safari. You may need to open the page menu first.",
      "Choose Add to Home Screen. Look under More if needed.",
      "Turn on Open as Web App if shown, then tap Add.",
    ],
  },
  iosChrome: {
    label: "Chrome on iPhone or iPad",
    steps: [
      "Tap Share next to the address bar in Chrome.",
      "Choose Add to Home Screen.",
      "Turn on Open as Web App if offered and tap Add. If the option is missing, try Safari.",
    ],
  },
  iosFirefox: {
    label: "Firefox on iPhone or iPad",
    steps: [
      "Tap Share in Firefox’s address bar.",
      "Choose Add to Home Screen, then tap Add.",
      "If this creates a browser shortcut, open the site in Safari to install it as a web app.",
    ],
  },
  iosEdge: {
    label: "Edge on iPhone or iPad",
    steps: [
      "Open the Edge menu and tap Share.",
      "Choose Add to Home Screen if available, then tap Add.",
      "If the option is missing, open this site in Safari and use Share → Add to Home Screen.",
    ],
  },
  androidChrome: {
    label: "Chrome on Android",
    steps: [
      "Tap the three-dot menu in Chrome.",
      "Choose Install and create shortcut or Add to Home screen.",
      "Tap Install and confirm.",
    ],
  },
  androidEdge: {
    label: "Edge on Android",
    steps: [
      "Open the Edge menu and look for Add to phone or Install app.",
      "Choose Install and confirm. If only a shortcut is available, try Chrome.",
    ],
  },
  androidFirefox: {
    label: "Firefox on Android",
    steps: [
      "Open Firefox’s three-dot menu and tap Install.",
      "Drag the icon onto your home screen or tap Add automatically.",
    ],
  },
  samsung: {
    label: "Samsung Internet on Android",
    steps: [
      "Tap the Install icon in the Samsung Internet address bar.",
      "Confirm installation. If the icon is missing, open this site in Chrome.",
    ],
  },
} as const;

export type GuideId = keyof typeof installGuides;

function deviceName({
  userAgent,
  userAgentData,
  platform,
  maxTouchPoints = 0,
}: BrowserHints) {
  const system = userAgentData?.platform || platform || "";
  if (/iPhone|iPod/i.test(userAgent)) return "iPhone";
  // Desktop-mode iPads can report a Mac user agent and platform.
  if (
    /iPad/i.test(userAgent) ||
    (/Macintosh|MacIntel/i.test(userAgent + system) && maxTouchPoints > 1)
  )
    return "iPad";
  if (/Android/i.test(userAgent) || system === "Android") return "Android";
  if (/CrOS/i.test(userAgent) || system === "Chrome OS") return "ChromeOS";
  if (/Windows/i.test(userAgent) || /^Win/.test(system)) return "Windows";
  if (/Macintosh|Mac OS X/i.test(userAgent) || /^Mac/.test(system))
    return "macOS";
  if (/Linux/i.test(userAgent) || /^Linux/.test(system)) return "Linux";
  return null;
}

function browserName({ userAgent, userAgentData }: BrowserHints) {
  const brands = userAgentData?.brands?.map(({ brand }) => brand) ?? [];
  // Embedded browsers and Chromium variants also advertise Chrome or Safari.
  if (/; wv\)|FBAN|FBAV|Instagram|GSA\//i.test(userAgent))
    return "In-app browser";
  if (/SamsungBrowser\//i.test(userAgent)) return "Samsung Internet";
  if (/Edg(?:e|A|iOS)?\//i.test(userAgent) || brands.includes("Microsoft Edge"))
    return "Edge";
  if (/Firefox\/|FxiOS\//i.test(userAgent)) return "Firefox";
  if (
    /OPR\/|OPiOS\/|Vivaldi\/|DuckDuckGo\//i.test(userAgent) ||
    brands.includes("Brave")
  )
    return null;
  if (/Chrome\/|CriOS\//i.test(userAgent) || brands.includes("Google Chrome"))
    return "Chrome";
  if (/Version\/.*Safari\//i.test(userAgent)) return "Safari";
  return null;
}

type Device = ReturnType<typeof deviceName>;
type Browser = ReturnType<typeof browserName>;

function guideFor(device: Device, browser: Browser): GuideId | null {
  if (device === "iPhone" || device === "iPad") {
    if (browser === "Safari") return "iosSafari";
    if (browser === "Chrome") return "iosChrome";
    if (browser === "Firefox") return "iosFirefox";
    if (browser === "Edge") return "iosEdge";
    return null;
  }
  if (device === "Android") {
    if (browser === "Samsung Internet") return "samsung";
    if (browser === "Chrome") return "androidChrome";
    if (browser === "Firefox") return "androidFirefox";
    if (browser === "Edge") return "androidEdge";
    return null;
  }
  if (device === "macOS" && browser === "Safari") return "macSafari";
  if (device === "Windows" && browser === "Firefox") return "windowsFirefox";
  if (device && browser === "Chrome") return "desktopChrome";
  if (device && browser === "Edge") return "desktopEdge";
  return null;
}

export function detectInstallGuide(hints: BrowserHints) {
  const device = deviceName(hints);
  const browser = browserName(hints);
  const guide = guideFor(device, browser);
  const label =
    browser && device ? `${browser} on ${device}` : device || "Other browser";
  if (guide || !device) return { guide, label, switchTo: null };

  // Give unsupported browsers a concrete alternative on the same device.
  if (device === "iPhone" || device === "iPad")
    return { guide: "iosSafari", label, switchTo: "Safari" } as const;
  if (device === "macOS")
    return { guide: "macSafari", label, switchTo: "Safari" } as const;
  if (device === "Android")
    return { guide: "androidChrome", label, switchTo: "Chrome" } as const;
  if (device === "Windows")
    return { guide: "desktopEdge", label, switchTo: "Edge" } as const;
  return { guide: "desktopChrome", label, switchTo: "Chrome" } as const;
}
