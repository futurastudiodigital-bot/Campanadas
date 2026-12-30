import { useEffect, useState } from 'react';
import type { AppMode, GiftData } from './types';
import { clearDraft, decodeGiftFromHash, loadDraft, type SavedDraft } from './lib/storage';
import { createEmptyGift, SAMPLE_GIFT } from './lib/steps';
import { bgMusic } from './lib/backgroundMusic';
import { LandingScreen } from './components/LandingScreen';
import { CreatorChat } from './components/CreatorChat';
import { ReceiverExperience } from './components/ReceiverExperience';
import { ShareModal } from './components/ShareModal';
import { SpotifyPersistentPlayer } from './components/SpotifyPersistentPlayer';

export default function App() {
  const [mode, setMode] = useState<AppMode>('landing');
  const [draft, setDraft] = useState<SavedDraft | null>(null);
  const [activeGift, setActiveGift] = useState<GiftData>(() => createEmptyGift());
  const [creatorStartStep, setCreatorStartStep] = useState(0);
  const [shareGift, setShareGift] = useState<GiftData | null>(null);

  useEffect(() => {
    // Check if URL contains a shared gift in #data=
    const fromHash = decodeGiftFromHash();
    if (fromHash) {
      setActiveGift(fromHash);
      if (fromHash.bgMusicSpotifyTrackId) {
        bgMusic.setSpotifyTrack(fromHash.bgMusicSpotifyUrl ?? '', fromHash.bgMusicSpotifyTrackId);
      }
      if (fromHash.bgMusicId) {
        bgMusic.selectTrack(fromHash.bgMusicId, false);
      }
      setMode('receiver');
      return;
    }

    // Otherwise check localStorage for an unfinished draft
    const saved = loadDraft();
    if (saved) {
      setDraft(saved);
    }

    const handleHashChange = () => {
      const nextHashGift = decodeGiftFromHash();
      if (nextHashGift) {
        setActiveGift(nextHashGift);
        setMode('receiver');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Ensure the chosen melody starts smoothly on the very first user gesture anywhere in the app
  useEffect(() => {
    const unlock = () => {
      bgMusic.autoStartIfAllowed(activeGift.bgMusicId ?? 'musicbox');
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, [activeGift.bgMusicId]);

  const handleStartNew = () => {
    clearDraft();
    setDraft(null);
    const fresh = createEmptyGift();
    setActiveGift(fresh);
    setCreatorStartStep(0);
    bgMusic.autoStartIfAllowed(fresh.bgMusicId ?? 'musicbox');
    setMode('creator');
  };

  const handleResumeDraft = () => {
    if (draft) {
      setActiveGift(draft.gift);
      setCreatorStartStep(draft.currentStepIndex);
      bgMusic.autoStartIfAllowed(draft.gift.bgMusicId ?? 'musicbox');
      setMode('creator');
    } else {
      handleStartNew();
    }
  };

  const handleViewExample = () => {
    setActiveGift(SAMPLE_GIFT);
    bgMusic.autoStartIfAllowed(SAMPLE_GIFT.bgMusicId ?? 'musicbox');
    setMode('preview');
  };

  const handleGoHome = () => {
    // Remove #data hash cleanly if user navigates home from receiver/example
    if (window.location.hash.includes('data=')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setDraft(loadDraft());
    setMode('landing');
  };

  return (
    <div className="min-h-dvh bg-[#090B18] text-[#F7F0DE]">
      {mode === 'landing' && (
        <LandingScreen
          draft={draft}
          onStartNew={handleStartNew}
          onResumeDraft={handleResumeDraft}
          onViewExample={handleViewExample}
        />
      )}

      {mode === 'creator' && (
        <CreatorChat
          initialGift={activeGift}
          initialStep={creatorStartStep}
          onHome={handleGoHome}
          onGiftChange={(updated) => setActiveGift(updated)}
          onPreview={(g) => {
            setActiveGift(g);
            setMode('preview');
          }}
          onOpenShare={(g) => setShareGift(g)}
        />
      )}

      {(mode === 'receiver' || mode === 'preview') && (
        <ReceiverExperience
          gift={activeGift}
          isPreview={mode === 'preview'}
          onHome={handleGoHome}
          onOpenShare={mode === 'preview' ? () => setShareGift(activeGift) : undefined}
          onCreateOwn={handleStartNew}
        />
      )}

      {shareGift && (
        <ShareModal
          gift={shareGift}
          onClose={() => setShareGift(null)}
          onPreview={() => {
            setActiveGift(shareGift);
            setShareGift(null);
            setMode('preview');
          }}
        />
      )}

      {/* Persistent Spotify background player mounted across all screens */}
      <SpotifyPersistentPlayer />
    </div>
  );
}
