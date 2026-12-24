import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { ChevronDown, Volume2, VolumeX } from 'lucide-react';
import { InvitationConfig, formatPortugueseDate } from '../types/invitation';
import { RunawayProposal } from './RunawayProposal';

interface GtaScrollShowcaseProps {
  config: InvitationConfig;
  onAccept: (dodgeCount: number) => void;
  onStartAmbientAudio: () => void;
  onToggleAmbientAudio: () => boolean;
}

const STAGE_PROGRESS_TARGETS = [0, 0.3, 0.52, 0.74, 0.96];

export function GtaScrollShowcase({
  config,
  onAccept,
  onStartAmbientAudio,
  onToggleAmbientAudio,
}: GtaScrollShowcaseProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeLayer, setActiveLayer] = useState(0);
  const [progressValue, setProgressValue] = useState(0);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [ambientStarted, setAmbientStarted] = useState(false);
  const [ambientMuted, setAmbientMuted] = useState(false);

  const formatted = formatPortugueseDate(config.dateISO);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setProgressValue(v);
    if (v < 0.21) setActiveLayer(0);
    else if (v < 0.42) setActiveLayer(1);
    else if (v < 0.63) setActiveLayer(2);
    else if (v < 0.83) setActiveLayer(3);
    else setActiveLayer(4);
  });

  // Layer 0: CIBELE zooms right past the viewer and disappears completely before Scene 2
  const nameScale = useTransform(scrollYProgress, [0, 0.04, 0.22], [0.95, 1.12, 6.8]);
  const nameOpacity = useTransform(scrollYProgress, [0, 0.13, 0.21], [1, 1, 0]);
  const introSubOpacity = useTransform(scrollYProgress, [0, 0.08, 0.15], [1, 0.85, 0]);
  const introBgScale = useTransform(scrollYProgress, [0, 0.22], [1.02, 1.22]);
  const introBgOpacity = useTransform(scrollYProgress, [0, 0.15, 0.22], [0.7, 0.55, 0]);

  // Layer 1: Table for two passes smoothly through lens
  const scene1Opacity = useTransform(scrollYProgress, [0.16, 0.23, 0.38, 0.45], [0, 1, 1, 0]);
  const scene1Scale = useTransform(scrollYProgress, [0.16, 0.3, 0.45], [0.9, 1.0, 1.14]);
  const scene1TextY = useTransform(scrollYProgress, [0.16, 0.3, 0.45], [32, 0, -28]);

  // Layer 2: Grill / Night atmosphere
  const scene2Opacity = useTransform(scrollYProgress, [0.39, 0.46, 0.59, 0.66], [0, 1, 1, 0]);
  const scene2Scale = useTransform(scrollYProgress, [0.39, 0.52, 0.66], [0.9, 1.0, 1.12]);
  const scene2TextY = useTransform(scrollYProgress, [0.39, 0.52, 0.66], [32, 0, -28]);

  // Layer 3: Casa Mineira Espetaria + 09 de Janeiro · 19:00
  const scene3Opacity = useTransform(scrollYProgress, [0.61, 0.68, 0.79, 0.86], [0, 1, 1, 0]);
  const scene3Scale = useTransform(scrollYProgress, [0.61, 0.73, 0.86], [0.9, 1.0, 1.14]);
  const scene3TextY = useTransform(scrollYProgress, [0.61, 0.73, 0.86], [32, 0, -28]);

  // Layer 4: Final Proposal Climax
  const scene4Opacity = useTransform(scrollYProgress, [0.82, 0.89, 1], [0, 1, 1]);
  const scene4Scale = useTransform(scrollYProgress, [0.82, 0.9, 1], [0.92, 1, 1]);

  const showLayer0 = progressValue < 0.225;
  const showLayer1 = progressValue >= 0.15 && progressValue <= 0.46;
  const showLayer2 = progressValue >= 0.38 && progressValue <= 0.67;
  const showLayer3 = progressValue >= 0.6 && progressValue <= 0.87;
  const showLayer4 = progressValue >= 0.81;

  const markError = (key: string) =>
    setImgErrors((prev) => ({ ...prev, [key]: true }));

  const jumpToStage = (idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const totalScrollable = track.offsetHeight - window.innerHeight;
    const targetTop = track.offsetTop + totalScrollable * STAGE_PROGRESS_TARGETS[idx];
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const handleAmbientClick = () => {
    if (!ambientStarted) {
      setAmbientStarted(true);
      setAmbientMuted(false);
      onStartAmbientAudio();
      return;
    }
    const nowMuted = onToggleAmbientAudio();
    setAmbientMuted(nowMuted);
  };

  return (
    <div ref={trackRef} className="relative h-[470vh] bg-[var(--background)]">
      {/* Top 2px Red-to-Pink Progress Bar */}
      <motion.div
        style={{ scaleX: scrollYProgress }}
        className="fixed top-0 left-0 right-0 z-40 h-[2px] origin-left bg-gradient-to-r from-[var(--primary)] via-[#EC4899] to-[var(--accent-pink)]"
      />

      {/* Discreet Right-Edge Stage Bars */}
      <nav
        aria-label="Etapas do convite"
        className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-2.5 sm:flex"
      >
        {['Início', 'O Convite', 'O Clima', 'O Lugar', 'Resposta'].map(
          (label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => jumpToStage(idx)}
              aria-label={`Ir para ${label}`}
              title={label}
              className="group flex items-center justify-end py-0.5 px-1 cursor-pointer"
            >
              <span
                className={`block w-[3px] transition-all duration-300 ${
                  activeLayer === idx
                    ? 'h-8 bg-gradient-to-b from-[var(--primary)] to-[var(--accent-pink)] shadow-[0_0_10px_rgba(225,29,72,0.85)]'
                    : 'h-4 bg-white/25 group-hover:bg-[var(--accent-pink)]'
                }`}
              />
            </button>
          )
        )}
      </nav>

      {/* Locked Cinema Viewport (no scrolling page feel — scenes fly through the viewer) */}
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[var(--background)]">
        {/* LAYER 0: Her Name Flying Past the Viewer */}
        {showLayer0 && (
          <motion.div
            style={{ opacity: nameOpacity }}
            className={`absolute inset-0 flex items-center justify-center ${
              activeLayer === 0 ? 'pointer-events-auto z-20' : 'pointer-events-none z-10'
            }`}
          >
            {!imgErrors.moon && (
              <motion.img
                src="/src/assets/images/gothic_moonlit_night_1795982259211.jpg"
                alt="Céu noturno em tons vermelho e rosa"
                referrerPolicy="no-referrer"
                onError={() => markError('moon')}
                style={{ scale: introBgScale, opacity: introBgOpacity }}
                className="absolute inset-0 h-full w-full object-cover will-change-transform"
              />
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(7,5,6,0.22)_0%,rgba(7,5,6,0.9)_78%,#070506_100%)]"
            />

            <div className="relative z-10 flex flex-col items-center px-6 text-center">
              <motion.p
                style={{ opacity: introSubOpacity }}
                className="mb-3 text-xs font-medium tracking-[0.28em] uppercase text-[var(--accent-pink)]"
              >
                Um convite de {config.senderName}
              </motion.p>

              {/* Giant Name Scaling Through the Camera */}
              <motion.h1
                style={{ scale: nameScale }}
                className="font-display text-6xl font-semibold tracking-tight text-[#FDF7F9] drop-shadow-[0_0_32px_rgba(225,29,72,0.55)] sm:text-8xl lg:text-[9rem] select-none will-change-transform"
              >
                {config.recipientName}
              </motion.h1>

              <motion.div
                style={{ opacity: introSubOpacity }}
                className="mt-6 flex flex-col items-center gap-2 text-xs tracking-widest uppercase text-[var(--ink-muted)]"
              >
                <span>Role suavemente para entrar</span>
                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <ChevronDown className="h-4 w-4 text-[var(--primary)]" />
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* LAYER 1: Scene 01 — O Convite (Clean Copy, Ready to Customize) */}
        {showLayer1 && (
          <motion.div
            style={{ opacity: scene1Opacity, scale: scene1Scale }}
            className={`absolute inset-0 flex items-end pb-16 sm:items-center sm:pb-0 will-change-transform ${
              activeLayer === 1 ? 'pointer-events-auto z-20' : 'pointer-events-none z-10'
            }`}
          >
            {!imgErrors.table && (
              <img
                src="/src/assets/images/espetaria_table_for_two_1795982259182.jpg"
                alt="Mesa preparada para dois sob luzes noturnas"
                referrerPolicy="no-referrer"
                onError={() => markError('table')}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#070506] via-[#070506]/72 to-[#070506]/35"
            />

            <motion.div
              style={{ y: scene1TextY }}
              className="relative z-10 mx-auto w-full max-w-5xl px-6 sm:px-10"
            >
              <div className="max-w-2xl">
                <div className="flex items-center gap-3 text-xs font-medium tracking-widest uppercase text-[var(--accent-pink)]">
                  <span className="tabular-nums">01</span>
                  <span aria-hidden="true">·</span>
                  <span>Uma noite nossa</span>
                </div>

                <h2 className="mt-4 font-display text-4xl font-medium leading-[1.08] text-[var(--ink)] sm:text-6xl [text-wrap:balance]">
                  Quis fazer algo especial{' '}
                  <span className="italic text-[var(--primary)]">
                    para te chamar.
                  </span>
                </h2>

                <p className="mt-5 text-base leading-relaxed text-[#E7D8DF] sm:text-lg">
                  Queria sair dos convites padrões por mensagem e fazer algo especial para te convidar para essa noite só nossa.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* LAYER 2: Scene 02 — O Clima & Brasa */}
        {showLayer2 && (
          <motion.div
            style={{ opacity: scene2Opacity, scale: scene2Scale }}
            className={`absolute inset-0 flex items-center bg-[radial-gradient(ellipse_at_top,rgba(225,29,72,0.12)_0%,#070506_70%)] will-change-transform ${
              activeLayer === 2 ? 'pointer-events-auto z-20' : 'pointer-events-none z-10'
            }`}
          >
            <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
              <motion.div
                style={{ y: scene2TextY }}
                className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12"
              >
                <div className="lg:col-span-7 overflow-hidden border border-[var(--border-hairline)] bg-[var(--surface)]">
                  {!imgErrors.grill ? (
                    <img
                      src="/src/assets/images/espetaria_charcoal_grill_1795982258906.jpg"
                      alt="Espetinhos artesanais na brasa"
                      referrerPolicy="no-referrer"
                      onError={() => markError('grill')}
                      className="h-64 w-full object-cover sm:h-96 lg:h-[440px]"
                    />
                  ) : (
                    <div className="flex h-72 items-center justify-center bg-[var(--surface)] font-display text-2xl italic text-[var(--accent-pink)]">
                      Na brasa e no ponto certo
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between border border-[var(--border-hairline)] bg-[var(--surface)]/95 p-7 sm:p-10">
                  <div>
                    <div className="flex items-center gap-3 text-xs font-medium tracking-widest uppercase text-[var(--accent-pink)]">
                      <span className="tabular-nums">02</span>
                      <span aria-hidden="true">·</span>
                      <span>O Clima</span>
                    </div>

                    <h2 className="mt-4 font-display text-3xl font-medium leading-tight text-[var(--ink)] sm:text-4xl [text-wrap:balance]">
                      Um começo simples para uma noite{' '}
                      <span className="italic text-[var(--primary)]">
                        inesquecível.
                      </span>
                    </h2>

                    <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                      Uma mesa para dois, um tempo para gente se conhecer melhor e a chance de descobrir que a gente combina ainda mais ao vivo com música ao fundo e uma boa comida.
                    </p>
                  </div>

                  <div className="mt-7 border-t border-[var(--border-hairline)] pt-5">
                    <button
                      type="button"
                      onClick={handleAmbientClick}
                      className="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent-pink)] hover:text-[var(--ink)] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {ambientStarted && ambientMuted ? (
                        <>
                          <VolumeX className="h-4 w-4 text-[var(--ink-muted)]" />
                          <span>Retomar música</span>
                        </>
                      ) : ambientStarted ? (
                        <>
                          <Volume2 className="h-4 w-4 text-[var(--primary)]" />
                          <span>Música tocando · Pausar</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4 text-[var(--primary)]" />
                          <span>Ativar trilha sonora enquanto navega</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* LAYER 3: Scene 03 — Casa Mineira Espetaria · 09 de Janeiro · 19:00 */}
        {showLayer3 && (
          <motion.div
            style={{ opacity: scene3Opacity, scale: scene3Scale }}
            className={`absolute inset-0 flex items-center justify-center will-change-transform ${
              activeLayer === 3 ? 'pointer-events-auto z-20' : 'pointer-events-none z-10'
            }`}
          >
            {!imgErrors.terrace && (
              <img
                src="/src/assets/images/espetaria_terrace_hero_1795982258687.jpg"
                alt={`Ambiente da ${config.venueName}`}
                referrerPolicy="no-referrer"
                onError={() => markError('terrace')}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#070506]/80 via-[#070506]/65 to-[#070506]"
            />

            <motion.div
              style={{ y: scene3TextY }}
              className="relative z-10 mx-auto max-w-4xl px-6 text-center"
            >
              <div className="flex items-center justify-center gap-3 text-xs font-medium tracking-widest uppercase text-[var(--accent-pink)]">
                <span className="tabular-nums">03</span>
                <span aria-hidden="true">·</span>
                <span>Onde & Quando</span>
              </div>

              <h2 className="mt-4 font-display text-5xl font-semibold leading-[1.04] tracking-tight text-[var(--ink)] sm:text-7xl lg:text-8xl [text-wrap:balance]">
                {config.venueName}
              </h2>

              <div className="mt-7 inline-flex flex-wrap items-center justify-center gap-3 border border-[var(--border-hairline)] bg-[#070506]/80 px-6 py-3.5 text-sm text-[var(--ink)] backdrop-blur-md">
                <span>{formatted.weekday}</span>
                <span aria-hidden="true" className="text-[var(--ink-muted)]">
                  ·
                </span>
                <span className="font-medium text-[var(--accent-pink)]">
                  {formatted.dayMonth}
                </span>
                <span aria-hidden="true" className="text-[var(--ink-muted)]">
                  ·
                </span>
                <span className="font-semibold text-[var(--primary)] tabular-nums">
                  Às {formatted.time}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* LAYER 4: Scene 04 — Climax Aceitar / Recusar */}
        {showLayer4 && (
          <motion.div
            style={{ opacity: scene4Opacity, scale: scene4Scale }}
            className={`absolute inset-0 flex items-center justify-center px-4 sm:px-8 will-change-transform ${
              activeLayer === 4 ? 'pointer-events-auto z-20' : 'pointer-events-none z-10'
            }`}
          >
            <div className="w-full max-w-3xl">
              <RunawayProposal config={config} onAccept={onAccept} />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
