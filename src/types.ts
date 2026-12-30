export type LockShape = 'heart' | 'square';
export type LockColor = 'gold' | 'silver' | 'red';

export interface LockConfig {
  initials: string;
  shape: LockShape;
  color: LockColor;
  message: string;
}

export interface SongConfig {
  url: string;
  trackId: string;
  title: string;
  artist: string;
}

export interface DestinationConfig {
  place: string;
  note: string;
}

export type BgMusicId =
  | 'christmas'
  | 'none'
  // Legacy IDs kept only so previously shared links/drafts remain compatible (normalized to 'christmas')
  | 'musicbox'
  | 'piano'
  | 'stars'
  | 'jazz'
  | 'bells'
  | 'spotify';

export interface GiftData {
  recipientName: string;
  senderName: string;
  photoDataUrl?: string;
  bgMusicId?: BgMusicId;
  bgMusicSpotifyUrl?: string;
  bgMusicSpotifyTrackId?: string;
  // 12 uvas content
  uva1Wish: string;
  uva2Resolutions: [string, string, string];
  uva3SecretMessage: string;
  uva4Voucher: string;
  uva5MomentCaption: string;
  uva6Admire: string;
  uva7Destination: DestinationConfig;
  uva8Song: SongConfig;
  uva9LetGo: string;
  uva10Prediction: string;
  uva11Promise: string;
  uva12GrandWish: string;
  uva12PhotoDataUrl?: string;
  // Lock & toast
  lock: LockConfig;
  toastText: string;
  createdAt?: string;
}

export interface ConstellationStar {
  x: number; // 0..100 normalized percent
  y: number; // 0..100 normalized percent
}

export interface ConstellationData {
  stars: ConstellationStar[];
  capturedAtIso: string;
  formattedDate: string;
  formattedTime: string;
}

export interface ReceiverMemory {
  lanternWish: string;
  constellation: ConstellationData | null;
  signatureDataUrl: string | null;
  voucherRedeemed: boolean;
  secretLoved: boolean;
  resolutionsChecked: [boolean, boolean, boolean];
  paperBurned: boolean;
  lockKeyDropped: boolean;
  customLock?: LockConfig;
  uva12PhotoDataUrl?: string;
  toastPhotoDataUrl?: string;
  toastPhotoCaption?: string;
  toastClinked: boolean;
  flightLaunched: boolean;
  selectedOracleIndex: number | null;
}

export type AppMode = 'landing' | 'creator' | 'receiver' | 'preview';

export interface UvaMeta {
  num: number;
  roman: string;
  title: string;
  shortLabel: string;
  accentHue: 'violet' | 'green' | 'amber' | 'gold' | 'rose' | 'indigo';
  defaultPrompt: string;
  altPrompt?: string;
  chips: string[];
  placeholder: string;
  colorHex: string;
}
