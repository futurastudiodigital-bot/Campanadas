import LZString from 'lz-string';
import type { GiftData } from '../types';

const DRAFT_KEY = 'campanadas_by_flor_draft_v1';

export interface SavedDraft {
  gift: GiftData;
  currentStepIndex: number;
  updatedAt: string;
}

export function saveDraft(gift: GiftData, currentStepIndex: number): void {
  try {
    const payload: SavedDraft = {
      gift,
      currentStepIndex,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
  } catch {
    // Storage quota exceeded (e.g. large photo); retry without photo
    try {
      const lighter = { ...gift, photoDataUrl: undefined };
      const payload: SavedDraft = {
        gift: lighter,
        currentStepIndex,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
    } catch {
      // Ignore silently
    }
  }
}

export function loadDraft(): SavedDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedDraft;
    if (!parsed || !parsed.gift) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore
  }
}

export function encodeGiftToHash(gift: GiftData): string {
  const json = JSON.stringify(gift);
  const compressed = LZString.compressToEncodedURIComponent(json);
  return `#data=${compressed}`;
}

export function decodeGiftFromHash(hashString?: string): GiftData | null {
  try {
    const hash = hashString ?? window.location.hash;
    if (!hash || !hash.includes('data=')) return null;
    const match = hash.match(/data=([^&]+)/);
    if (!match?.[1]) return null;
    const decompressed = LZString.decompressFromEncodedURIComponent(match[1]);
    if (!decompressed) return null;
    const parsed = JSON.parse(decompressed) as GiftData;
    if (!parsed || typeof parsed.recipientName !== 'string' || typeof parsed.senderName !== 'string') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function buildShareUrl(gift: GiftData): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}${encodeGiftToHash(gift)}`;
}

export function buildWhatsAppUrl(gift: GiftData, shareUrl: string): string {
  const text = `Hola ${gift.recipientName} ✨ Te preparé 12 campanadas con un deseo en cada uva para recibir el 2027 juntos. Ábrelas aquí cuando estés listo/a:\n\n${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function extractSpotifyTrackId(input: string): string {
  if (!input) return '';
  const trimmed = input.trim();
  // spotify:track:{id}
  const uriMatch = trimmed.match(/spotify:track:([A-Za-z0-9]{15,30})/);
  if (uriMatch?.[1]) return uriMatch[1];
  // https://open.spotify.com/(intl-xx/)?track/{id}
  const urlMatch = trimmed.match(/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?track\/([A-Za-z0-9]{15,30})/);
  if (urlMatch?.[1]) return urlMatch[1];
  // Direct embed url
  const embedMatch = trimmed.match(/open\.spotify\.com\/embed\/track\/([A-Za-z0-9]{15,30})/);
  if (embedMatch?.[1]) return embedMatch[1];
  return '';
}

export function getInitialsPair(recipientName: string, senderName: string): string {
  const r = (recipientName || 'A').trim().charAt(0).toUpperCase();
  const s = (senderName || 'B').trim().charAt(0).toUpperCase();
  return `${r} ♥ ${s}`;
}

export function compressImageFile(file: File, maxDim = 600, quality = 0.65): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No pudimos leer la imagen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas no disponible.'));
          return;
        }
        ctx.fillStyle = '#090B18';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function formatExactSpanishDate(date: Date): { formattedDate: string; formattedTime: string } {
  const formattedDate = date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const formattedTime = date.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return { formattedDate, formattedTime };
}
