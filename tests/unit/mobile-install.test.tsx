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
  it("shows just the current browser’s steps and returns focus", () => {
    vi.stubGlobal("navigator", {
      userAgent: "Mozilla/5.0 (X11; Linux x86_64) Chrome/145 Safari/537.36",
    });
    render(<Home />);
    const button = installButton();
    button.focus();
    fireEvent.click(button);
    expect(screen.getByRole("dialog", { name: "Install app" })).toBeVisible();
    const picker = screen.getByRole("combobox", { name: "Browser and device" });
    expect(picker).toHaveDisplayValue("Chrome on Linux");
    expect(screen.getByText(/Install page as app/)).toBeVisible();
    expect(screen.queryByText(/Add to Home Screen/i)).toBeNull();

    fireEvent.change(picker, { target: { value: "iosSafari" } });
    expect(screen.getByText(/Open as Web App/)).toBeVisible();
    expect(screen.queryByText(/Install page as app/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Close install help" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(button).toHaveFocus();
    fireEvent.click(button);
    expect(screen.getByRole("combobox")).toHaveDisplayValue("Chrome on Linux");
  });

  it("offers a manual choice without device information", () => {
    vi.stubGlobal("navigator", { userAgent: "" });
    render(<InstallApp />);
    fireEvent.click(installButton());
    expect(screen.getByText(/Choose your browser and device/)).toBeVisible();
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "androidChrome" },
    });
    expect(screen.getByText(/Install and create shortcut/)).toBeVisible();
  });

  it("explains when switching browsers is necessary", () => {
    vi.stubGlobal("navigator", {
      userAgent: "Mozilla/5.0 (Macintosh) Firefox/149.0",
    });
    render(<InstallApp />);
    fireEvent.click(installButton());
    expect(screen.getByText(/Open this page in Safari/)).toBeVisible();
    expect(screen.getByText(/Add to Dock/)).toBeVisible();
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "desktopChrome" },
    });
    expect(screen.queryByText(/Open this page in Safari/)).toBeNull();
  });

  it("keeps the signed-in mobile menu open when closing the dialog", () => {
    vi.stubGlobal("navigator", {
      userAgent: "Mozilla/5.0 (Linux; Android 14) Firefox/145.0",
    });
    render(<AppShell>Calendar</AppShell>);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    fireEvent.click(installButton());
    const dialog = screen.getByRole("dialog");
    expect(screen.getByRole("combobox")).toHaveDisplayValue(
      "Firefox on Android",
    );
    expect(screen.getByText(/Add automatically/)).toBeVisible();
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
