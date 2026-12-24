import { useCallback, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { InvitationConfig, formatPortugueseDate } from '../types/invitation';
import { soundEngine } from '../utils/soundEngine';
import { PixelMascot } from './PixelMascot';

interface RunawayProposalProps {
  config: InvitationConfig;
  onAccept: (dodgeCount: number) => void;
}

const DODGE_LABELS = [
  'Recusar',
  'Tem certeza?',
  'Ops, escorregou!',
  'Tenta de novo...',
  'Esse botão é tímido!',
  'Só o "Sim" funciona hoje',
];

export function RunawayProposal({ config, onAccept }: RunawayProposalProps) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const noButtonRef = useRef<HTMLButtonElement | null>(null);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [noOffset, setNoOffset] = useState<{ x: number; y: number } | null>(null);
  const formatted = formatPortugueseDate(config.dateISO);

  const dodgeButton = useCallback(() => {
    const arena = arenaRef.current;
    const btn = noButtonRef.current;
    if (!arena || !btn) return;

    const arenaRect = arena.getBoundingClientRect();
    const btnWidth = btn.offsetWidth || 136;
    const btnHeight = btn.offsetHeight || 46;

    const padX = 14;
    const padY = 14;
    const maxX = Math.max(padX, arenaRect.width - btnWidth - padX);
    const maxY = Math.max(padY, arenaRect.height - btnHeight - padY);

    let nextX = padX + Math.random() * (maxX - padX);
    let nextY = padY + Math.random() * (maxY - padY);

    if (noOffset) {
      for (let attempt = 0; attempt < 8; attempt++) {
        const candX = padX + Math.random() * (maxX - padX);
        const candY = padY + Math.random() * (maxY - padY);
        const dist = Math.hypot(candX - noOffset.x, candY - noOffset.y);
        if (dist > 85) {
          nextX = candX;
          nextY = candY;
          break;
        }
      }
    } else {
      nextX = arenaRect.width > 360 ? padX + 16 : padX + Math.random() * (maxX - padX);
      nextY = maxY - 8;
    }

    setNoOffset({ x: Math.round(nextX), y: Math.round(nextY) });
    setDodgeCount((c) => c + 1);
    soundEngine.playDodgeBlip();
  }, [noOffset]);

  const noLabel = DODGE_LABELS[Math.min(dodgeCount, DODGE_LABELS.length - 1)];
  const acceptScale = Math.min(1.24, 1 + dodgeCount * 0.045);

  return (
    <section className="relative w-full overflow-hidden border border-[var(--border-hairline)] bg-[var(--surface)]/92 px-6 py-9 text-center backdrop-blur-md sm:px-12 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-56 w-80 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(225,29,72,0.22)_0%,rgba(244,114,182,0.12)_50%,transparent_72%)] blur-2xl"
      />

      <div className="relative z-10 mx-auto max-w-xl">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs tracking-widest uppercase text-[var(--accent-pink)]">
          <span>{config.venueName}</span>
          <span aria-hidden="true">·</span>
          <span>{formatted.dayMonth}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatted.time}</span>
        </div>

        <div className="mt-4 flex flex-col items-center gap-3">
          {/* Preview pixel-art mascot (easy to revert) */}
          <PixelMascot
            character="miguel"
            mood={dodgeCount === 0 ? 'hopeful' : 'worried'}
            size={124}
          />
          <h2 className="font-display text-4xl font-medium leading-tight text-[var(--ink)] sm:text-5xl [text-wrap:balance]">
            E então, {config.recipientName}... você aceita sair comigo?
          </h2>
        </div>

        {dodgeCount > 0 && (
          <p className="mt-3 text-sm text-[var(--ink-muted)]">
            {dodgeCount < 3
              ? 'Parece que o botão de recusar não quer colaborar muito hoje.'
              : 'Ele realmente não vai deixar você clicar aí. Que tal aceitar?'}
          </p>
        )}

        {/* Bounded Interactive Arena */}
        <div
          ref={arenaRef}
          className="relative mt-7 flex min-h-[200px] w-full flex-col items-center justify-center gap-4 border border-dashed border-[var(--border-hairline)] bg-[var(--background)]/80 p-6 sm:min-h-[210px] sm:flex-row sm:gap-6"
        >
          <motion.button
            type="button"
            layout
            onClick={() => onAccept(dodgeCount)}
            animate={{ scale: acceptScale }}
            whileHover={{ scale: acceptScale * 1.03 }}
            whileTap={{ scale: acceptScale * 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="z-20 inline-flex items-center justify-center bg-gradient-to-r from-[var(--primary)] to-[#DB2777] px-7 py-3.5 text-sm font-medium text-white shadow-[0_14px_34px_-10px_rgba(225,29,72,0.75)] transition-opacity duration-200 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-pink)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sim, eu aceito!
          </motion.button>

          <motion.button
            ref={noButtonRef}
            type="button"
            onMouseEnter={dodgeButton}
            onPointerDown={(e) => {
              e.preventDefault();
              dodgeButton();
            }}
            onClick={(e) => {
              e.preventDefault();
              dodgeButton();
            }}
            initial={false}
            animate={
              noOffset
                ? { x: noOffset.x, y: noOffset.y }
                : { x: 0, y: 0 }
            }
            transition={{ type: 'spring', stiffness: 440, damping: 26 }}
            style={
              noOffset
                ? { position: 'absolute', left: 0, top: 0 }
                : undefined
            }
            className="z-20 inline-flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-6 py-3 text-sm font-medium text-[var(--ink-muted)] transition-colors duration-150 hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-pink)] whitespace-nowrap shrink-0 cursor-pointer select-none"
          >
            {noLabel}
          </motion.button>
        </div>

        {dodgeCount > 0 && (
          <p className="mt-3 text-xs text-[var(--accent-pink)] tabular-nums">
            Tentativas no &ldquo;Recusar&rdquo;: {dodgeCount}
          </p>
        )}
      </div>
    </section>
  );
}
