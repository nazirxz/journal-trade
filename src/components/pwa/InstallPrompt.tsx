"use client";

import { useEffect, useState } from "react";
import { Download, X, Share } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isIos() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // @ts-expect-error iOS Safari
    window.navigator.standalone === true
  );
}

/** Shared hook: captures the install event + platform state. */
function useInstall() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    setIos(isIos());
    setInstalled(isStandalone());

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
  }

  return { deferred, installed, ios, install };
}

/** Permanent button for the Settings page. */
export function InstallButton() {
  const { deferred, installed, ios, install } = useInstall();
  const [showIosHelp, setShowIosHelp] = useState(false);

  if (installed) {
    return (
      <p className="text-sm text-muted-foreground">
        ✓ Aplikasi sudah terpasang di perangkat ini.
      </p>
    );
  }

  if (ios) {
    return (
      <div>
        <button
          onClick={() => setShowIosHelp((v) => !v)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
        >
          <Share size={15} /> Cara Install di iPhone
        </button>
        {showIosHelp && (
          <p className="text-xs mt-3 text-muted-foreground leading-relaxed">
            Buka di Safari, ketuk tombol <strong>Bagikan</strong> (kotak dengan panah ke atas),
            lalu pilih <strong>&quot;Tambah ke Layar Utama&quot;</strong>.
          </p>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={install}
      disabled={!deferred}
      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
    >
      <Download size={15} />
      {deferred ? "Install Aplikasi" : "Belum tersedia di browser ini"}
    </button>
  );
}

/** Dismissible banner shown once on the feed. */
export function InstallBanner() {
  const { deferred, installed, ios, install } = useInstall();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(localStorage.getItem("install-banner-dismissed") === "1");
  }, []);

  function dismiss() {
    localStorage.setItem("install-banner-dismissed", "1");
    setDismissed(true);
  }

  if (installed || dismissed) return null;
  if (!deferred && !ios) return null;

  return (
    <div className="flex items-center gap-3 mb-6 p-3 rounded-lg border border-border bg-surface">
      <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0">
        <Download size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground">Install Trade Journal</p>
        <p className="text-xs text-muted-foreground">
          {ios ? "Tambahkan ke layar utama lewat menu Bagikan di Safari." : "Buka seperti aplikasi, langsung dari layar utama."}
        </p>
      </div>
      {!ios && (
        <button
          onClick={install}
          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity shrink-0"
        >
          Install
        </button>
      )}
      <button
        onClick={dismiss}
        className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shrink-0"
      >
        <X size={14} />
      </button>
    </div>
  );
}
