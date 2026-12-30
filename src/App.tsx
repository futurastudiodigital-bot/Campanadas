import { useEffect, useState } from 'react';
import { AlertCircle, Home } from 'lucide-react';
import type { AppMode, GiftData } from './types';
import {
  clearDraft,
  clearGiftUrlParams,
  loadDraft,
  parseGiftFromUrl,
  saveDraft,
  type SavedDraft,
} from './lib/storage';
import { createEmptyGift, SAMPLE_GIFT } from './lib/steps';
import { bgMusic, normalizeBgMusicId } from './lib/backgroundMusic';
import { LandingScreen } from './components/LandingScreen';
import { CreatorChat } from './components/CreatorChat';
import { ReceiverExperience } from './components/ReceiverExperience';
import { ShareModal } from './components/ShareModal';

function hydrateMusicFromGift(gift: GiftData) {
  bgMusic.selectTrack(normalizeBgMusicId(gift.bgMusicId), false);
}

export default function App() {
  // Synchronous check with absolute priority over localStorage BEFORE first render
  const [initialUrlResult] = useState(() => parseGiftFromUrl());

  const [mode, setMode] = useState<AppMode>(() =>
    initialUrlResult.hasDataParam ? 'receiver' : 'landing',
  );
  // Dedicated state for shared-link gifts — NEVER mixed with or persisted to creator draft
  const [recipientGiftData, setRecipientGiftData] = useState<GiftData | null>(
    () => initialUrlResult.gift,
  );
  const [linkError, setLinkError] = useState<string | null>(() => initialUrlResult.error);
  const [recipientSessionKey, setRecipientSessionKey] = useState(0);

  // Creator draft is ONLY loaded when the URL does NOT contain a shared gift
  const [draft, setDraft] = useState<SavedDraft | null>(() =>
    initialUrlResult.hasDataParam ? null : loadDraft(),
  );
  const [activeGift, setActiveGift] = useState<GiftData>(() => createEmptyGift());
  const [creatorStartStep, setCreatorStartStep] = useState(0);
  const [previewSource, setPreviewSource] = useState<'creator' | 'sample'>('creator');
  const [previewSessionKey, setPreviewSessionKey] = useState(0);
  const [shareGift, setShareGift] = useState<GiftData | null>(null);

  // Hydrate music if booted directly from a valid shared link
  useEffect(() => {
    if (initialUrlResult.gift) {
      hydrateMusicFromGift(initialUrlResult.gift);
    }
  }, [initialUrlResult.gift]);

  // Always listen for hashchange (even when booted from a shared link)
  useEffect(() => {
    const handleHashChange = () => {
      const next = parseGiftFromUrl();
      if (next.hasDataParam) {
        setShareGift(null);
        setRecipientGiftData(next.gift);
        setLinkError(next.error);
        setRecipientSessionKey((k) => k + 1);
        if (next.gift) {
          hydrateMusicFromGift(next.gift);
        }
        setMode('receiver');
      } else {
        setMode((prev) => {
          if (prev === 'receiver') {
            setRecipientGiftData(null);
            setLinkError(null);
            setDraft(loadDraft());
            return 'landing';
          }
          return prev;
        });
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const currentMusicId = normalizeBgMusicId(
    mode === 'receiver' && recipientGiftData
      ? recipientGiftData.bgMusicId
      : activeGift.bgMusicId,
  );

  // Ensure the chosen melody starts smoothly on the very first user gesture anywhere in the app
  useEffect(() => {
    const unlock = () => {
      bgMusic.autoStartIfAllowed(currentMusicId);
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, [currentMusicId]);

  const handleStartNew = () => {
    clearGiftUrlParams();
    clearDraft();
    setRecipientGiftData(null);
    setLinkError(null);
    setDraft(null);
    const fresh = createEmptyGift();
    setActiveGift(fresh);
    setCreatorStartStep(0);
    bgMusic.autoStartIfAllowed(fresh.bgMusicId ?? 'musicbox');
    setMode('creator');
  };

  const handleCreateOwnFromReceiver = () => {
    // Clean URL hash/search first and leave any pre-existing creator draft untouched
    clearGiftUrlParams();
    setRecipientGiftData(null);
    setLinkError(null);
    const fresh = createEmptyGift();
    setActiveGift(fresh);
    setCreatorStartStep(0);
    bgMusic.autoStartIfAllowed(fresh.bgMusicId ?? 'musicbox');
    setMode('creator');
  };

  const handleResumeDraft = () => {
    clearGiftUrlParams();
    setRecipientGiftData(null);
    setLinkError(null);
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
    clearGiftUrlParams();
    setRecipientGiftData(null);
    setLinkError(null);
    setActiveGift(SAMPLE_GIFT);
    setPreviewSource('sample');
    setPreviewSessionKey((k) => k + 1);
    bgMusic.autoStartIfAllowed(SAMPLE_GIFT.bgMusicId ?? 'musicbox');
    setMode('preview');
  };

  const handleUpdatePreviewGift = (updated: GiftData) => {
    setActiveGift(updated);
    if (previewSource === 'creator') {
      const existingDraft = loadDraft();
      saveDraft(updated, existingDraft?.currentStepIndex ?? creatorStartStep);
    }
  };

  const handleEditFromPreviewInCreator = (stepIndex: number) => {
    setCreatorStartStep(stepIndex);
    setMode('creator');
  };

  const handleGoHome = () => {
    clearGiftUrlParams();
    setRecipientGiftData(null);
    setLinkError(null);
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
            setPreviewSource('creator');
            setPreviewSessionKey((k) => k + 1);
            setMode('preview');
          }}
          onOpenShare={(g) => setShareGift(g)}
        />
      )}

      {mode === 'receiver' && linkError && !recipientGiftData && (
        <div className="min-h-dvh flex items-center justify-center px-6 py-12 bg-[radial-gradient(circle_at_top,_#251742_0%,_#090B18_60%)]">
          <div className="w-full max-w-md rounded-3xl bg-[#141328]/95 border border-[#E8C56D]/25 p-8 text-center shadow-2xl animate-fade-up">
            <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-amber-500/15 border border-amber-400/35 flex items-center justify-center text-amber-300">
              <AlertCircle className="w-7 h-7" />
            </div>
            <p className="text-[11px] tracking-[0.22em] text-[#E8C56D] uppercase mb-2">
              12 campanadas by flor
            </p>
            <h1 className="font-serif-editorial text-2xl sm:text-3xl text-[#F7F0DE] leading-snug mb-3">
              {linkError}
            </h1>
            <p className="text-sm text-[#F7F0DE]/65 leading-relaxed mb-7">
              Asegúrate de abrir el link tal como te lo compartieron (sin espacios ni texto cortado al final).
            </p>
            <button
              type="button"
              onClick={handleGoHome}
              className="w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Ir al inicio</span>
            </button>
          </div>
        </div>
      )}

      {mode === 'receiver' && recipientGiftData && (
        <ReceiverExperience
          key={`receiver-${recipientSessionKey}`}
          gift={recipientGiftData}
          isPreview={false}
          onHome={handleGoHome}
          onCreateOwn={handleCreateOwnFromReceiver}
        />
      )}

      {mode === 'preview' && (
        <ReceiverExperience
          key={`preview-${previewSessionKey}`}
          gift={activeGift}
          isPreview={true}
          isSample={previewSource === 'sample'}
          onHome={handleGoHome}
          onOpenShare={() => setShareGift(activeGift)}
          onCreateOwn={handleCreateOwnFromReceiver}
          onUpdateGift={handleUpdatePreviewGift}
          onEditInCreator={handleEditFromPreviewInCreator}
        />
      )}

      {shareGift && (
        <ShareModal
          gift={shareGift}
          onClose={() => setShareGift(null)}
          onPreview={() => {
            setActiveGift(shareGift);
            setPreviewSource('creator');
            setPreviewSessionKey((k) => k + 1);
            setShareGift(null);
            setMode('preview');
          }}
        />
      )}

    </div>
  );
}
