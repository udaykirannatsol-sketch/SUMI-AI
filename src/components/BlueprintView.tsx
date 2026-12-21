import { useState } from 'react';
import { Check, CheckCircle2, Copy, Download, FileCode2, Info } from 'lucide-react';
import { BLUEPRINT_FILES } from '../lib/blueprint';
import type { LanguageMode, ServerHealth } from '../types/sumi';
import { getUiCopy } from '../lib/i18n';

interface BlueprintViewProps {
  language: LanguageMode;
  health: ServerHealth | null;
  onDownloadZip: () => void;
  downloadingZip: boolean;
}

export function BlueprintView({
  language,
  health,
  onDownloadZip,
  downloadingZip,
}: BlueprintViewProps) {
  const copy = getUiCopy(language);
  const [selectedPath, setSelectedPath] = useState(BLUEPRINT_FILES[0].path);
  const [copied, setCopied] = useState(false);

  const selectedFile =
    BLUEPRINT_FILES.find((f) => f.path === selectedPath) || BLUEPRINT_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-white">
            {copy.blueprintTitle}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
            {copy.blueprintDesc}
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={downloadingZip}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-8px_rgba(139,92,246,0.8)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>{downloadingZip ? copy.exporting : copy.downloadFullZip}</span>
        </button>
      </header>

      {/* Server integration summary (boolean only, no key inputs) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-violet-950/10 dark:border-violet-400/15 bg-white dark:bg-[#0F0D18] p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-neutral-900 dark:text-white">
            {health?.geminiConfigured ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            ) : (
              <Info className="h-4 w-4 text-amber-500" />
            )}
            <span>Gemini API</span>
          </div>
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
            {health?.geminiConfigured
              ? 'Connected on server via GEMINI_API_KEY for streaming chat, image, and video endpoints.'
              : 'Configure GEMINI_API_KEY in Settings > Secrets to activate Gemini chat and media generation.'}
          </p>
        </div>

        <div className="rounded-xl border border-violet-950/10 dark:border-violet-400/15 bg-white dark:bg-[#0F0D18] p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-neutral-900 dark:text-white">
            {health?.sarvamConfigured ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            ) : (
              <Info className="h-4 w-4 text-amber-500" />
            )}
            <span>Sarvam AI Telugu Voice</span>
          </div>
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
            {health?.sarvamConfigured
              ? 'Connected on server via SARVAM_API_KEY for Telugu speech-to-text, text-to-speech, and translation.'
              : 'Add SARVAM_API_KEY in Settings > Secrets to enable Sarvam AI Telugu voice. Browser speech fallback remains active until then.'}
          </p>
        </div>
      </div>

      {/* Interactive blueprint file viewer */}
      <div className="overflow-hidden rounded-2xl border border-violet-950/10 dark:border-violet-400/15 bg-white dark:bg-[#0F0D18]">
        <div className="flex flex-wrap items-center gap-1 border-b border-violet-950/10 dark:border-violet-400/12 p-2">
          {BLUEPRINT_FILES.map((file) => {
            const active = file.path === selectedFile.path;
            return (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedPath(file.path)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-violet-600 text-white'
                    : 'text-neutral-600 hover:bg-violet-500/10 dark:text-neutral-300'
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5" />
                <span>{file.title}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-violet-950/8 dark:border-violet-400/10">
          <div className="min-w-0">
            <div className="font-mono text-xs text-violet-700 dark:text-violet-300">
              {selectedFile.path}
            </div>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              {selectedFile.summary}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/25 px-3 py-1.5 text-xs font-medium text-violet-700 dark:text-violet-200 hover:bg-violet-500/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? copy.copied : copy.copy}</span>
          </button>
        </div>

        <pre className="max-h-[480px] overflow-auto bg-[#0D0A16] p-4 text-[12.5px] leading-relaxed font-mono text-[#EAE6F7]">
          <code>{selectedFile.content}</code>
        </pre>
      </div>
    </div>
  );
}
