import { useState } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md';
  showWordmark?: boolean;
}

export function BrandLogo({ size = 'md', showWordmark = true }: BrandLogoProps) {
  const [imgError, setImgError] = useState(false);
  const dim = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <div
        className={`${dim} relative overflow-hidden rounded-xl bg-[#0C0914] ring-1 ring-violet-500/30 shadow-[0_0_20px_-6px_rgba(139,92,246,0.55)] shrink-0`}
      >
        {!imgError ? (
          <img
            src="/src/assets/images/sumi_brand_mark_1797842876573.jpg"
            alt="SUMI AI logo"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-700 via-purple-900 to-black text-white font-display font-bold text-sm">
            S
          </div>
        )}
      </div>
      {showWordmark && (
        <span className="font-display text-lg font-semibold tracking-tight text-[#171324] dark:text-white whitespace-nowrap">
          SUMI AI
        </span>
      )}
    </div>
  );
}
