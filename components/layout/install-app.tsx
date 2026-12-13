"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Download, EllipsisVertical, Share, Smartphone } from "lucide-react";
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
      {showHelp ? (
        <Modal
          title="Add to Home Screen"
          closeLabel="Close install help"
          onClose={() => setShowHelp(false)}
        >
          <div className="grid gap-4 text-sm leading-6">
            <div className="flex items-center gap-3">
              <Smartphone
                className="size-7 shrink-0 text-[var(--accent-strong)]"
                aria-hidden="true"
              />
              <p>
                Open your family calendar from your phone’s home screen. You’ll
                need an internet connection and may need to sign in again.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <section className="rounded-xl bg-[var(--info-soft)] p-4">
                <h3 className="mb-2 flex items-center gap-2 text-base font-extrabold">
                  <Share className="size-5" aria-hidden="true" />
                  iPhone · Safari
                </h3>
                <ol className="list-decimal space-y-1 pl-5">
                  <li>
                    Open this site in Safari and tap <strong>Share</strong>.
                  </li>
                  <li>
                    Choose <strong>Add to Home Screen</strong>.
                  </li>
                  <li>
                    Turn on <strong>Open as Web App</strong> if shown, then tap{" "}
                    <strong>Add</strong>.
                  </li>
                </ol>
              </section>
              <section className="rounded-xl bg-[var(--accent-soft)] p-4">
                <h3 className="mb-2 flex items-center gap-2 text-base font-extrabold">
                  <EllipsisVertical className="size-5" aria-hidden="true" />
                  Android · Chrome
                </h3>
                <ol className="list-decimal space-y-1 pl-5">
                  <li>
                    Open this site in Chrome and tap the <strong>⋮</strong>{" "}
                    menu.
                  </li>
                  <li>
                    Choose <strong>Install and create shortcut</strong> or{" "}
                    <strong>Add to Home screen</strong>.
                  </li>
                  <li>
                    Choose <strong>Install</strong> and confirm.
                  </li>
                </ol>
              </section>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
