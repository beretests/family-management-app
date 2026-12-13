import { expect, test } from "@playwright/test";

test("publishes the install metadata and protects the launch URL", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/manifest.webmanifest",
  );
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    "href",
    "/apple-touch-icon.png",
  );
  const response = await request.get("/manifest.webmanifest");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain(
    "application/manifest+json",
  );
  const manifest = await response.json();
  expect(manifest.display).toBe("standalone");
  expect(manifest.start_url).toBe("/schedule");
  for (const icon of manifest.icons) {
    const png = await request.get(icon.src);
    expect(png.ok()).toBe(true);
    expect(png.headers()["content-type"]).toContain("image/png");
  }
  await page.goto(manifest.start_url);
  await expect(page).toHaveURL(/\/sign-in(?:\?|$)/);
});

for (const { width, userAgent, label, step } of [
  {
    width: 320,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) Version/18.6 Mobile/15E148 Safari/604.1",
    label: "Safari on iPhone",
    step: "Open as Web App",
  },
  {
    width: 390,
    userAgent:
      "Mozilla/5.0 (Linux; Android 14) Chrome/145.0 Mobile Safari/537.36",
    label: "Chrome on Android",
    step: "Install and create shortcut",
  },
  {
    width: 412,
    userAgent: "Mozilla/5.0 (Linux; Android 14) Firefox/150.0",
    label: "Firefox on Android",
    step: "Add automatically",
  },
  {
    width: 1280,
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0) Chrome/145.0 Safari/537.36 Edg/145.0",
    label: "Edge on Windows",
    step: "Install this site as an app",
  },
]) {
  test.describe(label, () => {
    test.use({ userAgent, viewport: { width, height: 700 } });
    test(`shows matching steps at ${width}px and allows a correction`, async ({
      page,
    }) => {
      // Exercise the manual instructions even when Chrome could offer installation.
      await page.addInitScript(() => {
        window.addEventListener(
          "beforeinstallprompt",
          (event) => {
            event.preventDefault();
            event.stopImmediatePropagation();
          },
          true,
        );
      });
      await page.goto("/");
      const install = page.getByRole("button", {
        name: "Install app",
        exact: true,
      });
      await install.click();
      const dialog = page.getByRole("dialog", { name: "Install app" });
      const picker = dialog.getByRole("combobox", {
        name: "Browser and device",
      });
      await expect(picker.locator("option:checked")).toHaveText(label);
      const steps = dialog.getByRole("list");
      await expect(steps).toContainText(step);
      await expect(steps).not.toContainText("Add to Dock");
      await picker.selectOption({ label: "Safari on macOS" });
      await expect(steps).toContainText("Add to Dock");
      await expect(steps).not.toContainText(step);
      expect(
        await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(install).toBeFocused();
    });
  });
}
