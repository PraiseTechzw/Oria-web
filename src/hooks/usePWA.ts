import { useCallback, useEffect, useState } from 'react';
import {
  downloadTranslationOffline,
  ensureCrossRefsOffline,
  isCrossRefsInstalled,
  listInstalledMetas,
  removeTranslationOffline,
  StoredTranslationMeta,
} from '../services/offlineBibleDb';
import { TRANSLATIONS } from '../data/catalog';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBefore = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBefore);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBefore);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  return isOnline;
}

export function useOfflineLibrary(activeTranslation: string) {
  const [installed, setInstalled] = useState<Record<string, StoredTranslationMeta>>({});
  const [crossRefsReady, setCrossRefsReady] = useState(false);
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [progress, setProgress] = useState<Record<string, { pct: number; stage: string }>>({});

  const refresh = useCallback(async () => {
    const [metas, xr] = await Promise.all([listInstalledMetas(), isCrossRefsInstalled()]);
    const map: Record<string, StoredTranslationMeta> = {};
    for (const m of metas) map[m.code.toUpperCase()] = m;
    setInstalled(map);
    setCrossRefsReady(xr);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const downloadOne = useCallback(
    async (code: string) => {
      const upper = code.toUpperCase();
      setBusyCode(upper);
      try {
        const meta = await downloadTranslationOffline(upper, (pct, stage) => {
          setProgress((prev) => ({ ...prev, [upper]: { pct, stage } }));
        });
        setInstalled((prev) => ({ ...prev, [upper]: meta }));
        return true;
      } catch {
        return false;
      } finally {
        setBusyCode((prev) => (prev === upper ? null : prev));
        setTimeout(() => {
          setProgress((prev) => {
            const copy = { ...prev };
            delete copy[upper];
            return copy;
          });
        }, 1200);
      }
    },
    []
  );

  const downloadCrossRefs = useCallback(async () => {
    const ok = await ensureCrossRefsOffline();
    if (ok) setCrossRefsReady(true);
    return ok;
  }, []);

  const downloadAll = useCallback(async () => {
    for (const t of TRANSLATIONS) {
      if (!installed[t.code]) {
        await downloadOne(t.code);
      }
    }
    if (!crossRefsReady) {
      await downloadCrossRefs();
    }
  }, [crossRefsReady, downloadCrossRefs, downloadOne, installed]);

  const removeOne = useCallback(async (code: string) => {
    const upper = code.toUpperCase();
    await removeTranslationOffline(upper);
    setInstalled((prev) => {
      const copy = { ...prev };
      delete copy[upper];
      return copy;
    });
  }, []);

  // Silently warm-cache active Bible + cross-references on first online load so app works offline automatically
  useEffect(() => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    const upper = activeTranslation.toUpperCase();
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      if (cancelled) return;
      const metas = await listInstalledMetas();
      if (!metas.some((m) => m.code.toUpperCase() === upper)) {
        try {
          const meta = await downloadTranslationOffline(upper);
          if (!cancelled) setInstalled((prev) => ({ ...prev, [upper]: meta }));
        } catch {
          // Silent background prefetch failure is safe to ignore
        }
      }
      const xr = await isCrossRefsInstalled();
      if (!xr && !cancelled) {
        const ok = await ensureCrossRefsOffline();
        if (ok && !cancelled) setCrossRefsReady(true);
      }
    }, 1500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [activeTranslation]);

  const installedCount = Object.keys(installed).length;
  const totalBytes = Object.values(installed).reduce((sum, m) => sum + (m.sizeBytes || 0), 0);

  return {
    installed,
    installedCount,
    totalCount: TRANSLATIONS.length,
    totalBytes,
    crossRefsReady,
    busyCode,
    progress,
    downloadOne,
    downloadAll,
    downloadCrossRefs,
    removeOne,
    refresh,
  };
}
