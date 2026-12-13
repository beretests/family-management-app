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

for (const width of [320, 390, 412]) {
  test(`installation instructions fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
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
    const install = page.getByRole("button", { name: "Install app" });
    await expect(install).toBeVisible();
    // Use the same path as Safari, where no native install event is available.
    await install.click();
    const dialog = page.getByRole("dialog", { name: "Add to Home Screen" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("iPhone · Safari")).toBeVisible();
    await expect(dialog.getByText("Android · Chrome")).toBeVisible();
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
}
