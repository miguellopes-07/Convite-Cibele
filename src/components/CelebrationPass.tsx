import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  CalendarPlus,
  Check,
  Copy,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { InvitationConfig, formatPortugueseDate } from '../types/invitation';
import { downloadInvitationICS } from '../utils/calendar';
import { soundEngine } from '../utils/soundEngine';
import { PixelCouple } from './PixelMascot';

interface CelebrationPassProps {
  config: InvitationConfig;
  dodgeCount: number;
  emailSent: boolean | null;
  onReplaySequence: () => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  reached: boolean;
}

function getTimeRemaining(targetISO: string): TimeRemaining {
  const target = new Date(targetISO).getTime();
  const diff = target - Date.now();
  if (Number.isNaN(target) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, reached: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, reached: false };
}

export function CelebrationPass({
  config,
  dodgeCount,
  emailSent,
  onReplaySequence,
}: CelebrationPassProps) {
  const formatted = formatPortugueseDate(config.dateISO);
  const [countdown, setCountdown] = useState<TimeRemaining>(() =>
    getTimeRemaining(config.dateISO)
  );
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [copiedReply, setCopiedReply] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getTimeRemaining(config.dateISO));
    }, 1000);
    return () => clearInterval(timer);
  }, [config.dateISO]);

  const handleToggleAudio = () => {
    const nowMuted = soundEngine.toggleMute(config.soundtrackUrl);
    setMuted(nowMuted);
  };

  const replyText = `Oi ${config.senderName}! Vi o seu convite e... SIM, eu aceito! Nos vemos na ${config.venueName} no dia ${formatted.dayMonth} às ${formatted.time}.`;

  const handleCopyReply = async () => {
    try {
      await navigator.clipboard.writeText(replyText);
      setCopiedReply(true);
      window.setTimeout(() => setCopiedReply(false), 2600);
    } catch {
      // Clipboard fallback
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 mx-auto max-w-4xl px-5 py-14 sm:px-8 space-y-8"
    >
      {/* Top Celebration Metadata + Audio Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div className="flex flex-wrap items-center gap-2 text-xs tracking-widest uppercase text-[var(--primary)]">
          <span>Convite Aceito</span>
          <span aria-hidden="true">·</span>
          <span className="text-[var(--accent-pink)]">{formatted.dayMonth}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[var(--ink-muted)]">{config.venueName}</span>
        </div>

        <button
          type="button"
          onClick={handleToggleAudio}
          className="inline-flex items-center gap-2 border border-[var(--border-hairline)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent-pink)] cursor-pointer whitespace-nowrap shrink-0"
        >
          {muted ? (
            <VolumeX className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-[var(--primary)]" />
          )}
          <span>{muted ? 'Tocar música' : 'Pausar música'}</span>
        </button>
      </div>

      {/* Revealed Message Block */}
      <section className="relative overflow-hidden border border-[var(--border-hairline)] bg-[var(--surface)] p-7 sm:p-11">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(225,29,72,0.22)_0%,rgba(244,114,182,0.12)_50%,transparent_72%)] blur-2xl"
        />

        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs tracking-widest uppercase text-[var(--accent-pink)]">
              Agora é oficial
            </p>
            <h1 className="mt-3 font-display text-4xl font-medium leading-tight text-[var(--ink)] sm:text-5xl [text-wrap:balance]">
              Mal posso esperar, {config.recipientName}!
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
              {config.finalMessage}
            </p>
            <p className="mt-5 font-display text-2xl italic text-[var(--primary)]">
              — {config.senderName}
            </p>
          </div>

          {/* Preview pixel-art couple (easy to revert) */}
          <PixelCouple size={210} className="shrink-0 self-center sm:self-end" />
        </div>
      </section>

      {/* Official Night Pass + Live Countdown */}
      <section className="border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-7 sm:p-11">
        <div className="flex flex-col justify-between gap-6 border-b border-dashed border-[var(--border-hairline)] pb-7 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[var(--primary)]">
              Passe Oficial do Encontro
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium text-[var(--ink)] sm:text-4xl">
              {config.venueName}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[var(--ink-muted)]">
              <span>{formatted.weekday}</span>
              <span aria-hidden="true">·</span>
              <span>{formatted.dayMonth}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[var(--accent-pink)] tabular-nums">
                {formatted.time}
              </span>
            </div>
          </div>

          <div className="text-left md:text-right">
            <p className="text-xs tracking-wider uppercase text-[var(--ink-muted)]">
              Mesa para dois
            </p>
            <p className="mt-1 font-display text-2xl italic text-[var(--ink)]">
              {config.recipientName} & {config.senderName}
            </p>
          </div>
        </div>

        {/* Live Countdown for Dec 06, 19:00 */}
        <div className="py-8">
          <p className="text-center text-xs tracking-widest uppercase text-[var(--ink-muted)]">
            {countdown.reached
              ? 'Chegou o grande momento do nosso encontro!'
              : `Contagem regressiva para ${formatted.dayMonth} às ${formatted.time}`}
          </p>

          <div className="mx-auto mt-5 grid max-w-2xl grid-cols-4 gap-3 sm:gap-5">
            {[
              { label: 'Dias', value: countdown.days },
              { label: 'Horas', value: countdown.hours },
              { label: 'Minutos', value: countdown.minutes },
              { label: 'Segundos', value: countdown.seconds },
            ].map((item) => (
              <div
                key={item.label}
                className="border border-[var(--border-hairline)] bg-[var(--background)] py-4 text-center"
              >
                <div className="font-display text-3xl font-semibold text-transparent bg-clip-text bg-gradient-to-b from-[#FDF7F9] via-[#F472B6] to-[#E11D48] tabular-nums sm:text-5xl">
                  {String(item.value).padStart(2, '0')}
                </div>
                <div className="mt-1 text-xs text-[var(--ink-muted)]">
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          {dodgeCount > 0 && (
            <p className="mt-5 text-center text-xs text-[var(--accent-pink)] tabular-nums">
              {dodgeCount === 1
                ? 'Você ainda tentou fugir 1 vez antes de aceitar — mas valeu a pena!'
                : `Você tentou apertar em "Recusar" ${dodgeCount} vezes antes de aceitar!`}
            </p>
          )}
        </div>

        {/* Action Strip */}
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-[var(--border-hairline)] pt-7">
          <button
            type="button"
            onClick={() => downloadInvitationICS(config)}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[var(--primary)] to-[#DB2777] px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CalendarPlus className="h-4 w-4" />
            <span>Salvar na Agenda</span>
          </button>

          <button
            type="button"
            onClick={handleCopyReply}
            className="inline-flex items-center gap-2 border border-[var(--border-hairline)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent-pink)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedReply ? (
              <>
                <Check className="h-4 w-4 text-[var(--accent-pink)]" />
                <span>Resposta copiada!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copiar resposta para o {config.senderName}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReplaySequence}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Rever convite</span>
          </button>
        </div>

        {emailSent === true && (
          <p className="mt-5 text-center text-xs text-[var(--ink-muted)]">
            Confirmação enviada para o {config.senderName}.
          </p>
        )}
      </section>
    </motion.div>
  );
}
