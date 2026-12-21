import { useState } from 'react';
import { Check, Copy, Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { LanguageMode } from '../types/sumi';

interface PWAInstallButtonProps {
  language?: LanguageMode;
  variant?: 'header' | 'sidebar';
}

export function PWAInstallButton({
  language = 'en',
  variant = 'header',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) {
    return null;
  }

  const isTe = language === 'te';
  const label = isTe ? 'యాప్ ఇన్‌స్టాల్' : 'Install App';

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <>
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={handleClick}
          className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 px-3 text-xs font-medium text-white shadow-[0_0_18px_-6px_rgba(139,92,246,0.75)] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Smartphone className="h-3.5 w-3.5" />
          <span>{label}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 px-3 py-1.5 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{label}</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-violet-400/20 bg-white dark:bg-[#100D1B] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="SUMI AI app icon"
                  className="h-11 w-11 rounded-xl ring-1 ring-violet-500/30"
                />
                <div>
                  <h3 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
                    {isTe ? 'SUMI AI ను యాప్‌గా ఇన్‌స్టాల్ చేయండి' : 'Install SUMI AI on Your Phone'}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {isTe
                      ? 'ఇది .apk ఫైల్ కాదు — నేరుగా Chrome నుండి ఇన్‌స్టాల్ అయ్యే వెబ్ యాప్'
                      : 'Install directly via Chrome / Safari or build an .apk via ZIP'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="rounded-lg p-1 text-neutral-400 hover:bg-violet-500/10 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-neutral-700 dark:text-neutral-200 leading-relaxed">
              {isIOS ? (
                <ol className="list-decimal list-inside space-y-1.5">
                  <li>
                    {isTe
                      ? 'ఈ లింక్‌ను Safari లో నేరుగా ఓపెన్ చేసి Share బటన్ ట్యాప్ చేయండి.'
                      : 'Open this app directly in Safari and tap the Share button.'}
                  </li>
                  <li>
                    {isTe
                      ? 'Add to Home Screen ఎంచుకొని Add ట్యాప్ చేయండి.'
                      : 'Scroll down and tap Add to Home Screen, then Add.'}
                  </li>
                </ol>
              ) : (
                <ol className="list-decimal list-inside space-y-1.5">
                  <li>
                    {isTe
                      ? 'క్రింద ఉన్న Copy App Link క్లిక్ చేసి మీ ఫోన్ Chrome బ్రౌజర్‌లో ఓపెన్ చేయండి (AI Studio ప్రివ్యూ లోపల ఇన్‌స్టాల్ బటన్ బ్లాక్ అవుతుంది).'
                      : 'Copy the app link below and open it directly in Chrome on your phone (browsers block install prompts inside preview frames).'}
                  </li>
                  <li>
                    {isTe
                      ? 'Chrome మెను (⋮) → Install app లేదా Add to Home screen ట్యాప్ చేయండి.'
                      : 'Tap Chrome menu (⋮) → Install app (or Add to Home screen).'}
                  </li>
                  <li>
                    {isTe
                      ? 'రియల్ .apk ఫైల్ కావాలంటే Download ZIP తీసుకొని GitHub Actions ద్వారా APK బిల్డ్ చేసుకోవచ్చు.'
                      : 'For a standalone .apk file, download the ZIP and run the included GitHub Actions APK workflow.'}
                  </li>
                </ol>
              )}

              <button
                type="button"
                onClick={handleCopyLink}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 hover:bg-violet-500/18 py-2 text-xs font-medium text-violet-700 dark:text-violet-200 transition-colors cursor-pointer"
              >
                {copiedUrl ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedUrl ? (isTe ? 'లింక్ కాపీ అయింది' : 'App link copied') : (isTe ? 'యాప్ లింక్ కాపీ చేయండి' : 'Copy App Link')}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full rounded-xl bg-violet-600 hover:bg-violet-500 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer"
            >
              {isTe ? 'సరే' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
