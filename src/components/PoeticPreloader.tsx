import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface PoeticPreloaderProps {
  recipientName?: string;
  onComplete: () => void;
}

const CURIOUS_PHRASES = [
  'Ei, espera um segundo...',
  'Tem uma surpresa se formando aqui...',
  'Preparando tudo nos mínimos detalhes...',
  'Pronto. Pode entrar.',
];

export function PoeticPreloader({ recipientName, onComplete }: PoeticPreloaderProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 2650;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        window.setTimeout(onComplete, 320);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  const phraseIndex =
    progress < 28 ? 0 : progress < 62 ? 1 : progress < 92 ? 2 : 3;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--background)] px-6"
    >
      {/* Red & Pink ambient glow */}
      <motion.div
        aria-hidden="true"
        initial={{ scale: 0.75, opacity: 0.2 }}
        animate={{ scale: 1.15, opacity: 0.7 }}
        transition={{ duration: 2.5, ease: 'easeOut' }}
        className="pointer-events-none absolute h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(225,29,72,0.24)_0%,rgba(244,114,182,0.14)_48%,transparent_74%)] blur-3xl"
      />

      <div className="relative flex w-full max-w-md flex-col items-center text-center">
        {/* Cute Animated Forming Heart */}
        <div className="relative mb-8 flex h-32 w-32 items-center justify-center">
          <svg
            viewBox="0 0 120 120"
            className="h-full w-full overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            <motion.circle
              cx="60"
              cy="60"
              r="50"
              stroke="rgba(244, 114, 182, 0.4)"
              strokeWidth="1"
              strokeDasharray="3 5"
              initial={{ pathLength: 0, rotate: -30, opacity: 0 }}
              animate={{ pathLength: 1, rotate: 25, opacity: 1 }}
              transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: '60px 60px' }}
            />

            <motion.path
              d="M60 88C60 88 26 67 26 44.5C26 33.8 34.4 26 44.5 26C51.2 26 56.8 29.7 60 35.2C63.2 29.7 68.8 26 75.5 26C85.6 26 94 33.8 94 44.5C94 67 60 88 60 88Z"
              fill="#F472B6"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 0.22, scale: [0.85, 1.06, 1] }}
              transition={{ duration: 0.9, delay: 1.4, ease: 'easeOut' }}
              style={{ transformOrigin: '60px 58px' }}
            />

            <motion.path
              d="M60 88C60 88 26 67 26 44.5C26 33.8 34.4 26 44.5 26C51.2 26 56.8 29.7 60 35.2C63.2 29.7 68.8 26 75.5 26C85.6 26 94 33.8 94 44.5C94 67 60 88 60 88Z"
              stroke="#E11D48"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.85, ease: [0.22, 1, 0.36, 1] }}
            />

            <motion.path
              d="M38.5 43.5C38.5 38.5 42.5 34.8 47.2 34.8"
              stroke="#F472B6"
              strokeOpacity="0.85"
              strokeWidth="1.5"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.85 }}
              transition={{ duration: 0.8, delay: 1.1, ease: 'easeOut' }}
            />
          </svg>
        </div>

        <p className="font-display text-3xl italic text-[var(--ink)] sm:text-4xl">
          {recipientName?.trim() ? `Para ${recipientName.trim()}` : 'Para você'}
        </p>

        <motion.p
          key={phraseIndex}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-3 text-sm text-[var(--ink-muted)]"
        >
          {CURIOUS_PHRASES[phraseIndex]}
        </motion.p>

        <div className="mt-7 w-60">
          <div className="h-[2px] w-full overflow-hidden bg-white/10">
            <div
              className="h-full origin-left bg-gradient-to-r from-[var(--primary)] to-[var(--accent-pink)] transition-transform duration-75"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs text-[var(--ink-muted)] tabular-nums">
            <span>Carregando</span>
            <span>{progress}%</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="mt-8 text-xs text-[var(--ink-muted)] underline-offset-4 hover:text-[var(--accent-pink)] hover:underline transition-colors cursor-pointer whitespace-nowrap"
        >
          Pular abertura
        </button>
      </div>
    </motion.div>
  );
}
