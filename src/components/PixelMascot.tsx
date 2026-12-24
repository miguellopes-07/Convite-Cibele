import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

import miguelHopeful0 from '../assets/images/sprites/miguel_hopeful_0.png';
import miguelHopeful1 from '../assets/images/sprites/miguel_hopeful_1.png';
import miguelHopeful2 from '../assets/images/sprites/miguel_hopeful_2.png';
import miguelHopeful3 from '../assets/images/sprites/miguel_hopeful_3.png';

import miguelWorried0 from '../assets/images/sprites/miguel_worried_0.png';
import miguelWorried1 from '../assets/images/sprites/miguel_worried_1.png';
import miguelWorried2 from '../assets/images/sprites/miguel_worried_2.png';
import miguelWorried3 from '../assets/images/sprites/miguel_worried_3.png';

import fluidS0 from '../assets/images/sprites/couple_fluid_s0.png';
import fluidS1 from '../assets/images/sprites/couple_fluid_s1.png';
import fluidS4 from '../assets/images/sprites/couple_fluid_s4.png';
import fluidS5 from '../assets/images/sprites/couple_fluid_s5.png';
import fluidS7 from '../assets/images/sprites/couple_fluid_s7.png';
import fluidM0 from '../assets/images/sprites/couple_fluid_m0.png';
import fluidM1 from '../assets/images/sprites/couple_fluid_m1.png';
import fluidM2 from '../assets/images/sprites/couple_fluid_m2.png';
import fluidM3 from '../assets/images/sprites/couple_fluid_m3.png';

export type PixelMascotMood = 'idle' | 'hopeful' | 'worried' | 'celebrate';
export type PixelCharacter = 'miguel';

interface FrameStep {
  frame: number;
  ms: number;
}

const MIGUEL_HOPEFUL_FRAMES = [miguelHopeful0, miguelHopeful1, miguelHopeful2, miguelHopeful3];
const MIGUEL_WORRIED_FRAMES = [miguelWorried0, miguelWorried1, miguelWorried2, miguelWorried3];
const COUPLE_FLUID_FRAMES = [
  fluidS0, // 0: shy stand
  fluidM0, // 1: blink holding one hand
  fluidS1, // 2: cute step closer
  fluidS4, // 3: happy stand + 3 hearts
  fluidM1, // 4: anticipation knee-bend crouch
  fluidM2, // 5: rising upward lift
  fluidS5, // 6: peak jump cheer ^ ^
  fluidS7, // 7: high cheer jump (4 hearts)
  fluidM3, // 8: soft landing knee-bend ^ ^
];

const MIGUEL_HOPEFUL_SEQ: FrameStep[] = [
  { frame: 0, ms: 800 },
  { frame: 1, ms: 200 },
  { frame: 0, ms: 320 },
  { frame: 2, ms: 340 },
  { frame: 3, ms: 520 },
  { frame: 2, ms: 260 },
];

const MIGUEL_WORRIED_SEQ: FrameStep[] = [
  { frame: 0, ms: 190 },
  { frame: 1, ms: 210 },
  { frame: 2, ms: 190 },
  { frame: 3, ms: 190 },
];

// Smooth first-date cycle holding only one inner hand: stand -> blink -> step -> anticipate -> lift -> jump -> land -> settle
const COUPLE_FLUID_SEQ: FrameStep[] = [
  { frame: 0, ms: 460 },
  { frame: 1, ms: 165 },
  { frame: 3, ms: 340 },
  { frame: 4, ms: 160 },
  { frame: 5, ms: 135 },
  { frame: 6, ms: 210 },
  { frame: 5, ms: 135 },
  { frame: 8, ms: 195 },
  { frame: 3, ms: 280 },
  { frame: 2, ms: 240 },
  { frame: 1, ms: 160 },
  { frame: 3, ms: 260 },
  { frame: 4, ms: 155 },
  { frame: 5, ms: 130 },
  { frame: 7, ms: 230 },
  { frame: 8, ms: 210 },
];

function useSpriteSequence(sequence: FrameStep[], reduced: boolean | null): number {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    setStepIndex(0);
  }, [sequence]);

  useEffect(() => {
    if (reduced) return;
    const current = sequence[stepIndex % sequence.length];
    const timer = window.setTimeout(() => {
      setStepIndex((i) => (i + 1) % sequence.length);
    }, current.ms);
    return () => window.clearTimeout(timer);
  }, [sequence, stepIndex, reduced]);

  return reduced ? 0 : sequence[stepIndex % sequence.length].frame;
}

function StackedSprite({
  frames,
  activeFrame,
  alt,
  height,
  aspectRatio,
  glowClass,
}: {
  frames: string[];
  activeFrame: number;
  alt: string;
  height: number;
  aspectRatio: number;
  glowClass: string;
}) {
  const width = Math.round(height * aspectRatio);

  return (
    <span
      className="relative inline-block shrink-0 select-none"
      style={{ width, height }}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-1 bottom-2 top-4 rounded-full blur-lg ${glowClass}`}
      />
      {frames.map((src, idx) => (
        <img
          key={idx}
          src={src}
          alt={idx === activeFrame ? alt : ''}
          aria-hidden={idx !== activeFrame}
          draggable={false}
          className={`absolute inset-0 z-10 block h-full w-full object-contain object-bottom [image-rendering:pixelated] ${
            idx === activeFrame ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />
      ))}
    </span>
  );
}

interface PixelMascotProps {
  character?: PixelCharacter;
  mood?: PixelMascotMood;
  size?: number;
  className?: string;
}

export function PixelMascot({
  mood = 'hopeful',
  size = 124,
  className = '',
}: PixelMascotProps) {
  const reduced = useReducedMotion();
  const isWorried = mood === 'worried';

  const frames = isWorried ? MIGUEL_WORRIED_FRAMES : MIGUEL_HOPEFUL_FRAMES;
  const sequence = isWorried ? MIGUEL_WORRIED_SEQ : MIGUEL_HOPEFUL_SEQ;
  const aspectRatio = isWorried ? 316 / 600 : 354 / 576;

  const activeFrame = useSpriteSequence(sequence, reduced);
  const alt = isWorried
    ? 'Animação em pixel art do Miguel assustado'
    : 'Animação em pixel art do Miguel acenando';

  return (
    <span className={`inline-flex shrink-0 items-end justify-center ${className}`}>
      <StackedSprite
        frames={frames}
        activeFrame={activeFrame}
        alt={alt}
        height={size}
        aspectRatio={aspectRatio}
        glowClass="bg-[radial-gradient(circle,rgba(244,114,182,0.22)_0%,rgba(225,29,72,0.12)_55%,transparent_76%)]"
      />
    </span>
  );
}

export function PixelCouple({ size = 216, className = '' }: { size?: number; className?: string }) {
  const reduced = useReducedMotion();
  const activeFrame = useSpriteSequence(COUPLE_FLUID_SEQ, reduced);

  return (
    <div className={`inline-flex shrink-0 items-end justify-center ${className}`}>
      <StackedSprite
        frames={COUPLE_FLUID_FRAMES}
        activeFrame={activeFrame}
        alt="Miguel e Cibele comemorando em pixel art"
        height={size}
        aspectRatio={440 / 480}
        glowClass="bg-[radial-gradient(circle,rgba(225,29,72,0.28)_0%,rgba(244,114,182,0.18)_55%,transparent_78%)]"
      />
    </div>
  );
}
