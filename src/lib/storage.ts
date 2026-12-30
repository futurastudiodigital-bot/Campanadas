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

export const SAFE_SHARE_URL_LIMIT = 18000;
const INVALID_LINK_MESSAGE =
  'No pudimos abrir estas 12 campanadas. Revisa que el enlace esté completo.';

export interface DecodedLinkResult {
  hasDataParam: boolean;
  gift: GiftData | null;
  error: string | null;
}

export interface ShareUrlResult {
  url: string;
  warning: string | null;
  omittedPhotos: boolean;
  originalLength: number;
  finalLength: number;
}

function getCleanBaseUrl(): string {
  return `${window.location.origin}${window.location.pathname}`;
}

export function clearGiftUrlParams(): void {
  try {
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  } catch (err) {
    console.error('[12 campanadas] No se pudo limpiar la URL:', err);
  }
}

export function encodeGiftToHash(gift: GiftData): string {
  const json = JSON.stringify(gift);
  const compressed = LZString.compressToEncodedURIComponent(json);
  return `#data=${compressed}`;
}

function extractRawDataParam(segment: string): { found: boolean; raw: string } {
  if (!segment) return { found: false, raw: '' };
  const match = segment.match(/(?:^|[#?&])data=([^&#]*)/);
  if (!match) return { found: false, raw: '' };
  return { found: true, raw: match[1] ?? '' };
}

function tryDecompressPayload(raw: string): string | null {
  const candidates: string[] = [raw];
  if (raw.includes(' ')) {
    candidates.push(raw.replace(/ /g, '+'));
  }
  try {
    const decoded = decodeURIComponent(raw);
    if (decoded !== raw) {
      candidates.push(decoded);
      if (decoded.includes(' ')) {
        candidates.push(decoded.replace(/ /g, '+'));
      }
    }
  } catch {
    // Ignore malformed percent-encoding and try remaining candidates
  }

  for (const candidate of candidates) {
    try {
      const result = LZString.decompressFromEncodedURIComponent(candidate);
      if (result && result.trim().startsWith('{')) {
        return result;
      }
    } catch {
      // Try next candidate
    }
  }
  return null;
}

export function parseGiftFromUrl(urlParts?: {
  hash?: string;
  search?: string;
}): DecodedLinkResult {
  if (typeof window === 'undefined' && !urlParts) {
    return { hasDataParam: false, gift: null, error: null };
  }

  const hash = urlParts?.hash ?? window.location.hash ?? '';
  const search = urlParts?.search ?? window.location.search ?? '';

  const fromHash = extractRawDataParam(hash);
  const fromSearch = fromHash.found ? { found: false, raw: '' } : extractRawDataParam(search);
  const selected = fromHash.found ? fromHash : fromSearch;

  if (!selected.found) {
    return { hasDataParam: false, gift: null, error: null };
  }

  if (!selected.raw) {
    console.error('[12 campanadas] El parámetro data= está vacío en la URL.', {
      source: fromHash.found ? 'hash' : 'search',
    });
    return { hasDataParam: true, gift: null, error: INVALID_LINK_MESSAGE };
  }

  try {
    const decompressed = tryDecompressPayload(selected.raw);
    if (!decompressed) {
      console.error('[12 campanadas] No se pudo descomprimir el payload de la URL.', {
        source: fromHash.found ? 'hash' : 'search',
        rawLength: selected.raw.length,
      });
      return { hasDataParam: true, gift: null, error: INVALID_LINK_MESSAGE };
    }

    const parsed = JSON.parse(decompressed) as GiftData;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.recipientName !== 'string' ||
      typeof parsed.senderName !== 'string'
    ) {
      console.error('[12 campanadas] El formato de datos del enlace es inválido.', parsed);
      return { hasDataParam: true, gift: null, error: INVALID_LINK_MESSAGE };
    }

    return { hasDataParam: true, gift: parsed, error: null };
  } catch (err) {
    console.error('[12 campanadas] Error al parsear el regalo compartido desde la URL:', err);
    return { hasDataParam: true, gift: null, error: INVALID_LINK_MESSAGE };
  }
}

export function decodeGiftFromHash(hashString?: string): GiftData | null {
  return parseGiftFromUrl(hashString !== undefined ? { hash: hashString, search: '' } : undefined)
    .gift;
}

export function buildShareUrl(gift: GiftData): string {
  return `${getCleanBaseUrl()}${encodeGiftToHash(gift)}`;
}

function recompressDataUrl(dataUrl: string, maxDim: number, quality: number): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onerror = () => resolve(dataUrl);
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > height) {
          if (width > maxDim) {
            height = Math.max(1, Math.round((height * maxDim) / width));
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.max(1, Math.round((width * maxDim) / height));
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.fillStyle = '#090B18';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch {
        resolve(dataUrl);
      }
    };
    img.src = dataUrl;
  });
}

export async function buildSafeShareUrl(gift: GiftData): Promise<ShareUrlResult> {
  const initialUrl = buildShareUrl(gift);
  const originalLength = initialUrl.length;

  if (originalLength <= SAFE_SHARE_URL_LIMIT) {
    return {
      url: initialUrl,
      warning: null,
      omittedPhotos: false,
      originalLength,
      finalLength: originalLength,
    };
  }

  const hasMainPhoto = Boolean(gift.photoDataUrl);
  const hasExtraPhoto = Boolean(gift.uva12PhotoDataUrl);

  if (!hasMainPhoto && !hasExtraPhoto) {
    return {
      url: initialUrl,
      warning:
        'El enlace es bastante largo; si al compartirlo se corta, prueba acortar algún texto.',
      omittedPhotos: false,
      originalLength,
      finalLength: originalLength,
    };
  }

  // Try progressive canvas recompression before dropping any photo
  const passes = [
    { maxDim: 380, quality: 0.5 },
    { maxDim: 280, quality: 0.42 },
    { maxDim: 220, quality: 0.34 },
  ];

  let bestGift: GiftData = gift;
  let bestUrl = initialUrl;

  for (const pass of passes) {
    const candidate: GiftData = {
      ...gift,
      photoDataUrl: gift.photoDataUrl
        ? await recompressDataUrl(gift.photoDataUrl, pass.maxDim, pass.quality)
        : undefined,
      uva12PhotoDataUrl: gift.uva12PhotoDataUrl
        ? await recompressDataUrl(gift.uva12PhotoDataUrl, pass.maxDim, pass.quality)
        : undefined,
    };
    const candidateUrl = buildShareUrl(candidate);
    if (candidateUrl.length < bestUrl.length) {
      bestGift = candidate;
      bestUrl = candidateUrl;
    }
    if (candidateUrl.length <= SAFE_SHARE_URL_LIMIT) {
      return {
        url: candidateUrl,
        warning:
          'Comprimimos un poco más las fotos para que el enlace sea liviano y no se corte al compartirlo.',
        omittedPhotos: false,
        originalLength,
        finalLength: candidateUrl.length,
      };
    }
  }

  // Still too long: omit the extra Campanada 12 photo first
  if (bestGift.uva12PhotoDataUrl) {
    const withoutExtra: GiftData = { ...bestGift, uva12PhotoDataUrl: undefined };
    const withoutExtraUrl = buildShareUrl(withoutExtra);
    if (withoutExtraUrl.length <= SAFE_SHARE_URL_LIMIT) {
      return {
        url: withoutExtraUrl,
        warning:
          'Las fotos juntas superaban el tamaño seguro del enlace. Se mantuvo la foto principal y se omitió la foto extra de la campanada 12 para evitar que el link se rompa.',
        omittedPhotos: true,
        originalLength,
        finalLength: withoutExtraUrl.length,
      };
    }
    bestGift = withoutExtra;
    bestUrl = withoutExtraUrl;
  }

  // Omit main photo as last resort so the share link stays intact
  if (bestGift.photoDataUrl) {
    const withoutPhotos: GiftData = {
      ...bestGift,
      photoDataUrl: undefined,
      uva12PhotoDataUrl: undefined,
    };
    const withoutPhotosUrl = buildShareUrl(withoutPhotos);
    return {
      url: withoutPhotosUrl,
      warning:
        'La foto era demasiado pesada para incluirla dentro del enlace. Generamos el link sin fotos para asegurarnos de que abra completo y sin errores.',
      omittedPhotos: true,
      originalLength,
      finalLength: withoutPhotosUrl.length,
    };
  }

  return {
    url: bestUrl,
    warning:
      'El enlace resultó muy largo; revisa que no se corte al enviarlo por mensajería.',
    omittedPhotos: false,
    originalLength,
    finalLength: bestUrl.length,
  };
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
