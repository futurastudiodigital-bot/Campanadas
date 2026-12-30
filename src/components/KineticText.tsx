import { useEffect, useState } from 'react';

// =========================================================
// UVA 1: Word-by-word luminous float & unblur cascade
// =========================================================
interface ShimmerWordsProps {
  text: string;
  className?: string;
  baseDelayMs?: number;
  stepMs?: number;
}

export function ShimmerWords({
  text,
  className = '',
  baseDelayMs = 120,
  stepMs = 95,
}: ShimmerWordsProps) {
  const words = text.split(' ').filter(Boolean);
  return (
    <p className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block animate-word-rise mr-[0.26em]"
          style={{
            animationDelay: `${baseDelayMs + idx * stepMs}ms`,
          }}
        >
          {word}
        </span>
      ))}
    </p>
  );
}

// =========================================================
// UVA 3: Real-time live typing chat text with typing dots
// =========================================================
interface LiveTypingMessageProps {
  text: string;
  onTypingStateChange?: (state: 'typing-indicator' | 'streaming' | 'done') => void;
  onComplete?: () => void;
}

export function LiveTypingMessage({
  text,
  onTypingStateChange,
  onComplete,
}: LiveTypingMessageProps) {
  const [phase, setPhase] = useState<'indicator' | 'streaming' | 'done'>('indicator');
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    setPhase('indicator');
    setVisibleCount(0);
    onTypingStateChange?.('typing-indicator');

    // Brief realistic "escribiendo..." indicator
    const startTimer = setTimeout(() => {
      setPhase('streaming');
      onTypingStateChange?.('streaming');
    }, 950);

    return () => clearTimeout(startTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  useEffect(() => {
    if (phase !== 'streaming') return;
    if (visibleCount >= text.length) {
      setPhase('done');
      onTypingStateChange?.('done');
      onComplete?.();
      return;
    }

    const currentChar = text[visibleCount];
    // Natural human rhythm: slight pause after commas/periods
    const delay =
      currentChar === '.' || currentChar === '!' || currentChar === '?'
        ? 185
        : currentChar === ',' || currentChar === ';'
        ? 110
        : 24 + Math.random() * 24;

    const timer = setTimeout(() => {
      setVisibleCount((c) => c + 1);
    }, delay);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, visibleCount, text]);

  if (phase === 'indicator') {
    return (
      <div className="flex items-center gap-1.5 py-1.5 px-1" aria-label="Escribiendo mensaje">
        <span className="w-2 h-2 rounded-full bg-white/85 animate-typing-dot" style={{ animationDelay: '0ms' }} />
        <span className="w-2 h-2 rounded-full bg-white/85 animate-typing-dot" style={{ animationDelay: '160ms' }} />
        <span className="w-2 h-2 rounded-full bg-white/85 animate-typing-dot" style={{ animationDelay: '320ms' }} />
      </div>
    );
  }

  return (
    <span className="leading-relaxed">
      {text.slice(0, visibleCount)}
      {phase === 'streaming' && (
        <span
          className="inline-block w-[2px] h-[1em] bg-[#FFF8DC] align-middle ml-0.5 animate-caret-blink"
          aria-hidden="true"
        />
      )}
    </span>
  );
}

// =========================================================
// UVA 6: Radiant golden ink line-by-line glow wipe
// =========================================================
interface RadiantInkLinesProps {
  text: string;
  className?: string;
}

export function RadiantInkLines({ text, className = '' }: RadiantInkLinesProps) {
  // Split smoothly into short poetic segments by punctuation or ~5 words
  const rawSentences = text
    .split(/(?<=[.,;:])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const segments: string[] = [];
  rawSentences.forEach((sentence) => {
    const words = sentence.split(' ');
    if (words.length <= 7) {
      segments.push(sentence);
    } else {
      for (let i = 0; i < words.length; i += 6) {
        segments.push(words.slice(i, i + 6).join(' '));
      }
    }
  });

  return (
    <div className={`space-y-2 ${className}`}>
      {segments.map((seg, idx) => (
        <p
          key={`${idx}-${seg.slice(0, 8)}`}
          className="animate-ink-sweep"
          style={{
            animationDelay: `${idx * 420}ms`,
          }}
        >
          {seg}
        </p>
      ))}
    </div>
  );
}

// =========================================================
// UVA 10: Cosmic prophecy mist-to-sharp reveal
// =========================================================
interface OracleProphecyRevealProps {
  text: string;
  className?: string;
}

export function OracleProphecyReveal({ text, className = '' }: OracleProphecyRevealProps) {
  const words = text.split(' ').filter(Boolean);
  return (
    <p className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block animate-oracle-reveal mr-[0.25em]"
          style={{
            animationDelay: `${360 + idx * 80}ms`,
          }}
        >
          {word}
        </span>
      ))}
    </p>
  );
}

// =========================================================
// UVA 12: Grand celestial finale staggered golden burst
// =========================================================
interface FinaleCascadeTextProps {
  text: string;
  className?: string;
}

export function FinaleCascadeText({ text, className = '' }: FinaleCascadeTextProps) {
  const words = text.split(' ').filter(Boolean);
  return (
    <p className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block animate-finale-glow mr-[0.26em]"
          style={{
            animationDelay: `${220 + idx * 105}ms`,
          }}
        >
          {word}
        </span>
      ))}
    </p>
  );
}
