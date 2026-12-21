import type { OrbState } from '../types/sumi';

interface AssistantOrbProps {
  state: OrbState;
  size?: 'sm' | 'lg';
}

export function AssistantOrb({ state, size = 'lg' }: AssistantOrbProps) {
  const isLarge = size === 'lg';
  const outerDim = isLarge ? 'h-40 w-40 sm:h-48 sm:w-48' : 'h-12 w-12';
  const coreDim = isLarge ? 'h-24 w-24 sm:h-28 sm:w-28' : 'h-8 w-8';

  return (
    <div
      className={`relative flex items-center justify-center ${outerDim} select-none`}
      aria-label={`SUMI AI assistant orb ${state}`}
    >
      {/* Ambient soft violet aura */}
      <div
        className={`absolute inset-0 rounded-full blur-3xl transition-opacity duration-500 ${
          state === 'listening'
            ? 'bg-violet-500/45 opacity-100'
            : state === 'thinking'
              ? 'bg-purple-500/40 opacity-95'
              : state === 'speaking'
                ? 'bg-fuchsia-500/35 opacity-100'
                : 'bg-violet-600/28 opacity-80'
        }`}
      />

      {/* Listening pulse wave rings */}
      {state === 'listening' && (
        <>
          <div className="orb-listen-ring absolute inset-2 rounded-full border border-violet-400/50" />
          <div
            className="orb-listen-ring absolute inset-0 rounded-full border border-purple-400/35"
            style={{ animationDelay: '0.55s' }}
          />
        </>
      )}

      {/* Sculpted orbital halo rings */}
      <div
        className={`absolute ${
          isLarge ? 'inset-4' : 'inset-0.5'
        } rounded-full border border-violet-400/25 ${
          state === 'thinking' ? 'orb-thinking' : 'orb-orbit'
        }`}
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0%, rgba(167,139,250,0.45) 35%, transparent 65%, rgba(124,58,237,0.3) 85%, transparent 100%)',
          maskImage: 'radial-gradient(closest-side, transparent 78%, black 80%, black 98%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(closest-side, transparent 78%, black 80%, black 98%, transparent 100%)',
        }}
      />

      {isLarge && (
        <div
          className="orb-orbit-reverse absolute inset-7 rounded-full border border-purple-300/20"
          style={{
            background:
              'conic-gradient(from 140deg, transparent 0%, rgba(196,181,253,0.35) 30%, transparent 60%)',
            maskImage: 'radial-gradient(closest-side, transparent 84%, black 86%, black 98%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(closest-side, transparent 84%, black 86%, black 98%, transparent 100%)',
          }}
        />
      )}

      {/* Luminous amethyst core sphere */}
      <div
        className={`${coreDim} orb-breathe relative overflow-hidden rounded-full shadow-[0_0_50px_-6px_rgba(139,92,246,0.75)] ring-1 ring-violet-200/40`}
        style={{
          background:
            state === 'listening'
              ? 'radial-gradient(circle at 32% 28%, #ede9fe 0%, #8b5cf6 38%, #4c1d95 75%, #130826 100%)'
              : state === 'speaking'
                ? 'radial-gradient(circle at 32% 28%, #f5d0fe 0%, #a855f7 38%, #581c87 74%, #120721 100%)'
                : 'radial-gradient(circle at 32% 28%, #ddd6fe 0%, #7c3aed 40%, #2e1065 76%, #0b0618 100%)',
        }}
      >
        {/* Subtle inner specular reflection */}
        <div
          className="absolute inset-0 rounded-full opacity-70"
          style={{
            background:
              'radial-gradient(ellipse at 35% 22%, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0.12) 28%, transparent 56%)',
          }}
        />

        {/* Animated voice bars when speaking or listening */}
        {(state === 'speaking' || state === 'listening') && isLarge && (
          <div className="absolute inset-0 flex items-center justify-center gap-1.5">
            {[0, 1, 2, 3, 4].map((idx) => (
              <span
                key={idx}
                className="speak-bar block w-1.5 rounded-full bg-white/85"
                style={{
                  height: idx === 2 ? '34%' : idx === 1 || idx === 3 ? '24%' : '15%',
                  animationDelay: `${idx * 0.14}s`,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
