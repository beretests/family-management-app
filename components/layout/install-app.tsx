"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Download, Info } from "lucide-react";
import {
  detectInstallGuide,
  installGuides,
  type GuideId,
} from "@/lib/install-guidance";
import { Modal } from "@/components/ui/modal";

type InstallPrompt = Event & {
  prompt: () => Promise<unknown>;
};

const standaloneQuery = "(display-mode: standalone)";

function subscribeToDisplayMode(notify: () => void) {
  const query = window.matchMedia?.(standaloneQuery);
  query?.addEventListener("change", notify);
  return () => query?.removeEventListener("change", notify);
}

function isStandalone() {
  return (
    window.matchMedia?.(standaloneQuery).matches === true ||
    ("standalone" in navigator && navigator.standalone === true)
  );
}

export function InstallApp() {
  // Render only after hydration so installed users never see an install prompt.
  const standalone = useSyncExternalStore(
    subscribeToDisplayMode,
    isStandalone,
    () => true,
  );
  const [installed, setInstalled] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const deferred = useRef<InstallPrompt | null>(null);

  useEffect(() => {
    if (standalone || installed) return;

    function rememberPrompt(event: Event) {
      if (!("prompt" in event) || typeof event.prompt !== "function") return;
      event.preventDefault();
      deferred.current = event as InstallPrompt;
    }

    function finishInstall() {
      setInstalled(true);
      setShowHelp(false);
    }

    window.addEventListener("beforeinstallprompt", rememberPrompt);
    window.addEventListener("appinstalled", finishInstall);
    return () => {
      window.removeEventListener("beforeinstallprompt", rememberPrompt);
      window.removeEventListener("appinstalled", finishInstall);
      deferred.current = null;
    };
  }, [installed, standalone]);

  if (standalone || installed) return null;

  async function install() {
    const current = deferred.current;
    if (current) {
      // A browser prompt can be used once, including when dismissed.
      deferred.current = null;
      try {
        await current.prompt();
        return;
      } catch {
        // A stale prompt should still give the user a way to install.
      }
    }
    setShowHelp(true);
  }

  return (
    <>
      <button
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[var(--accent)] bg-[var(--accent-soft)] px-4 text-sm font-bold text-[var(--accent-strong)] transition hover:bg-white"
        onClick={install}
        type="button"
      >
        <Download aria-hidden="true" className="size-5" />
        Install app
      </button>
      {showHelp ? <InstallHelp onClose={() => setShowHelp(false)} /> : null}
    </>
  );
}

function InstallHelp({ onClose }: { onClose: () => void }) {
  // This component only mounts after a click without a usable native prompt.
  const [detected] = useState(() => detectInstallGuide(navigator));
  const [override, setOverride] = useState<GuideId | null>(null);
  const id = override ?? detected.guide;
  const guide = id ? installGuides[id] : null;

  return (
    <Modal
      title="Install app"
      closeLabel="Close install help"
      onClose={onClose}
    >
      <div className="grid min-w-0 gap-4 text-sm leading-6">
        <label className="grid min-w-0 gap-1 font-bold">
          Browser and device
          <select
            className="min-h-11 w-full min-w-0 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-base font-semibold"
            value={override ?? ""}
            onChange={(event) => {
              const value = event.currentTarget.value;
              setOverride(value ? (value as GuideId) : null);
            }}
          >
            <option value="">{detected.label}</option>
            {Object.entries(installGuides).map(([key, option]) =>
              key === detected.guide && !detected.switchTo ? null : (
                <option key={key} value={key}>
                  {option.label}
                </option>
              ),
            )}
          </select>
        </label>
        <div
          aria-live="polite"
          aria-atomic="true"
          className="grid gap-3 rounded-xl bg-[var(--accent-soft)] p-4"
        >
          {!override && detected.switchTo ? (
            <p className="font-bold">
              Open this page in {detected.switchTo} on the same device, then
              follow these steps.
            </p>
          ) : null}
          {guide ? (
            <ol className="grid list-decimal gap-2 pl-5 marker:font-bold marker:text-[var(--accent-strong)]">
              {guide.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          ) : (
            <p>
              Choose your browser and device above to see the steps. If this
              page opened inside another app, open it in your usual browser
              first.
            </p>
          )}
        </div>
        <p className="flex items-start gap-2 text-[var(--muted)]">
          <Info aria-hidden="true" className="mt-1 size-4 shrink-0" />
          You’ll need an internet connection and may need to sign in again.
        </p>
      </div>
    </Modal>
  );
}
