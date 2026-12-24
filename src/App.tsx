import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { AppStage, INVITATION_CONFIG } from './types/invitation';
import { PoeticPreloader } from './components/PoeticPreloader';
import { GtaScrollShowcase } from './components/GtaScrollShowcase';
import { CelebrationPass } from './components/CelebrationPass';
import { CelebrationAuraCanvas } from './components/CelebrationAuraCanvas';
import { soundEngine } from './utils/soundEngine';

export default function App() {
  const [stage, setStage] = useState<AppStage>('loading');
  const [dodgeCount, setDodgeCount] = useState(0);
  const [emailSent, setEmailSent] = useState<boolean | null>(null);

  const startActiveAudio = useCallback(() => {
    soundEngine.startTrack(INVITATION_CONFIG.soundtrackUrl);
  }, []);

  const handleToggleAmbientAudio = useCallback(() => {
    return soundEngine.toggleMute(INVITATION_CONFIG.soundtrackUrl);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setStage((curr) => (curr === 'loading' ? 'sequence' : curr));
  }, []);

  const handleAcceptInvitation = async (attempts: number) => {
    setDodgeCount(attempts);
    startActiveAudio();
    setStage('celebration');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const response = await fetch('/api/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accepted: true,
          recipientName: INVITATION_CONFIG.recipientName,
          dodgeCount: attempts,
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as { emailSent?: boolean };
        setEmailSent(Boolean(data.emailSent));
      } else {
        setEmailSent(false);
      }
    } catch {
      setEmailSent(false);
    }
  };

  useEffect(() => {
    return () => {
      soundEngine.stop();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--ink)]">
      {/* Red & Pink Glowing Sparks / Cinema Bokeh during Celebration */}
      <CelebrationAuraCanvas active={stage === 'celebration'} />

      {/* Cute Forming Heart Preloader */}
      <AnimatePresence>
        {stage === 'loading' && (
          <PoeticPreloader
            recipientName={INVITATION_CONFIG.recipientName}
            onComplete={handlePreloaderComplete}
          />
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main>
        <AnimatePresence mode="wait">
          {stage === 'sequence' && (
            <GtaScrollShowcase
              key="sequence"
              config={INVITATION_CONFIG}
              onAccept={handleAcceptInvitation}
              onStartAmbientAudio={startActiveAudio}
              onToggleAmbientAudio={handleToggleAmbientAudio}
            />
          )}

          {stage === 'celebration' && (
            <CelebrationPass
              key="celebration"
              config={INVITATION_CONFIG}
              dodgeCount={dodgeCount}
              emailSent={emailSent}
              onReplaySequence={() => {
                soundEngine.stop();
                setStage('sequence');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
