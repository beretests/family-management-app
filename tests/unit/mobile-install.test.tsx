import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { AppShell } from "@/components/layout/app-shell";
import { InstallApp } from "@/components/layout/install-app";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function installButton() {
  return screen.getByRole("button", { name: "Install app" });
}

describe("mobile app installation", () => {
  it("explains both phone menus on the landing page and returns focus", () => {
    render(<Home />);
    const button = installButton();
    button.focus();
    fireEvent.click(button);
    expect(
      screen.getByRole("dialog", { name: "Add to Home Screen" }),
    ).toBeVisible();
    expect(screen.getByText("iPhone · Safari")).toBeVisible();
    expect(screen.getByText("Open as Web App")).toBeVisible();
    expect(screen.getByText("Android · Chrome")).toBeVisible();
    expect(screen.getByText("Install and create shortcut")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Close install help" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(button).toHaveFocus();
  });

  it("keeps the signed-in mobile menu open when closing the dialog", () => {
    render(<AppShell>Calendar</AppShell>);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    fireEvent.click(installButton());
    const dialog = screen.getByRole("dialog");
    fireEvent.keyDown(dialog, { key: "Escape" });
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Close" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("defers the native prompt until a tap and consumes it only once", () => {
    render(<InstallApp />);
    const prompt = vi.fn().mockResolvedValue({ outcome: "dismissed" });
    const event = Object.assign(
      new Event("beforeinstallprompt", { cancelable: true }),
      { prompt },
    );
    fireEvent(window, event);
    expect(event.defaultPrevented).toBe(true);
    expect(prompt).not.toHaveBeenCalled();
    fireEvent.click(installButton());
    expect(prompt).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(installButton());
    expect(prompt).toHaveBeenCalledOnce();
    expect(screen.getByRole("dialog")).toBeVisible();
    fireEvent(window, new Event("appinstalled"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("offers instructions when the browser no longer accepts the prompt", async () => {
    render(<InstallApp />);
    fireEvent(
      window,
      Object.assign(new Event("beforeinstallprompt"), {
        prompt: vi.fn().mockRejectedValue(new Error("Expired")),
      }),
    );
    fireEvent.click(installButton());
    expect(await screen.findByRole("dialog")).toBeVisible();
  });

  it("hides installation controls in standalone mode and unsubscribes", () => {
    const removeEventListener = vi.fn();
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener,
      })),
    );
    const view = render(<InstallApp />);
    expect(window.matchMedia).toHaveBeenCalledWith(
      "(display-mode: standalone)",
    );
    expect(screen.queryByRole("button")).toBeNull();
    view.unmount();
    expect(removeEventListener).toHaveBeenCalledWith(
      "change",
      expect.any(Function),
    );
  });

  it("recognizes iPhone home-screen launches without matchMedia", () => {
    vi.stubGlobal("navigator", { standalone: true });
    render(<InstallApp />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
