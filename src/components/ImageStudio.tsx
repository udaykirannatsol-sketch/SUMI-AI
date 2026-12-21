import { apiUrl } from '../lib/api';
import { useState } from 'react';
import { Download, Image as ImageIcon, Loader2 } from 'lucide-react';
import type { GeneratedMedia, LanguageMode } from '../types/sumi';
import { getUiCopy } from '../lib/i18n';

interface ImageStudioProps {
  language: LanguageMode;
  gallery: GeneratedMedia[];
  onImageCreated: (item: GeneratedMedia) => void;
}

const RATIOS = ['1:1', '16:9', '9:16', '4:3', '3:4'] as const;

export function ImageStudio({ language, gallery, onImageCreated }: ImageStudioProps) {
  const copy = getUiCopy(language);
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<(typeof RATIOS)[number]>('1:1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(apiUrl('/api/media/image'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), aspectRatio }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not generate image.');
      }
      onImageCreated({
        type: 'image',
        url: data.imageUrl,
        prompt: prompt.trim(),
        aspectRatio,
        createdAt: Date.now(),
      });
      setPrompt('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image generation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-8">
      <header className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-white">
          {copy.imageStudioTitle}
        </h1>
        <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
          {copy.imageStudioDesc}
        </p>
      </header>

      <form
        onSubmit={handleGenerate}
        className="rounded-2xl border border-violet-950/10 dark:border-violet-400/15 bg-white dark:bg-[#0F0D18] p-4 sm:p-5 space-y-4"
      >
        <textarea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={copy.imagePromptPlaceholder}
          className="w-full resize-none rounded-xl border border-violet-950/10 dark:border-violet-400/15 bg-neutral-50 dark:bg-[#161226] px-4 py-3 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:border-violet-500 focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-neutral-100 dark:bg-[#161226] p-1">
            {RATIOS.map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setAspectRatio(ratio)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                  aspectRatio === ratio
                    ? 'bg-white text-violet-700 shadow-xs dark:bg-violet-600 dark:text-white'
                    : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 px-5 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
            <span>{loading ? copy.generatingImage : copy.generateImage}</span>
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/25 bg-red-500/8 px-4 py-3 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}
      </form>

      <div className="mt-8">
        {gallery.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-violet-950/15 dark:border-violet-400/20 py-16 text-center px-6">
            <ImageIcon className="h-8 w-8 text-violet-500/60 mb-3" />
            <p className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
              Your generated images will appear here
            </p>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              Enter a prompt above to create artwork powered by Gemini image generation.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {gallery.map((item) => (
              <div
                key={item.createdAt}
                className="overflow-hidden rounded-2xl border border-violet-950/10 dark:border-violet-400/15 bg-white dark:bg-[#0F0D18]"
              >
                <img
                  src={item.url}
                  alt={item.prompt}
                  referrerPolicy="no-referrer"
                  className="w-full h-72 object-cover bg-[#0C0A14]"
                />
                <div className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="text-sm text-neutral-800 dark:text-neutral-100 line-clamp-2">
                      {item.prompt}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500 tabular-nums">
                      {item.aspectRatio} Â· {new Date(item.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <a
                    href={item.url}
                    download={`sumi-ai-${item.createdAt}.png`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-violet-500/20 text-violet-600 hover:bg-violet-500/10 dark:text-violet-300"
                    title="Download image"
                    aria-label="Download image"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


