export type MoodCategory = 'all' | 'chill' | 'workout' | 'focus' | 'romantic' | 'sad_acoustic' | 'party' | 'indie';

export interface LyricsLine {
  time: number; // in seconds
  text: string;
}

export interface LyricsData {
  isSynced: boolean;
  lines: LyricsLine[];
  plainText: string;
  source?: string;
}

export interface Track {
  id: string;
  videoId: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  durationFormatted: string;
  thumbnail: string;
  thumbnailLarge?: string;
  audioUrl?: string;
  streamUrl?: string;
  mood: MoodCategory;
  genre: string;
  bpm?: number;
  acousticness?: number; // 0.0 to 1.0 (for mood-lock filtering)
  energy?: number; // 0.0 to 1.0
  isLiked?: boolean;
  isOffline?: boolean;
  offlineBlobUrl?: string;
  addedAt?: number;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  thumbnail: string;
  year?: string;
  tracksCount?: number;
  tracks?: Track[];
}

export interface Artist {
  id: string;
  name: string;
  thumbnail: string;
  followers?: string;
  monthlyListeners?: string;
  topTracks?: Track[];
  similarArtists?: string[];
  bio?: string;
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  coverUrl: string;
  trackCount: number;
  tracks: Track[];
  isCustom?: boolean;
  createdAt: number;
}

export interface RadioResponse {
  currentTrack: Track;
  queue: Track[];
  moodLock: MoodCategory;
  filteredCount: number;
  similarArtists: string[];
}

export type RepeatMode = 'off' | 'all' | 'one';

export interface HomeShelf {
  id: string;
  title: string;
  description?: string;
  tracks: Track[];
}

export interface HomeFeedResponse {
  country: string;
  language: string;
  shelves: HomeShelf[];
  quickPicks: Track[];
  allTracks: Track[];
}

export interface EqualizerPreset {
  id: string;
  name: string;
  gains: number[]; // 10 bands: 32Hz, 64Hz, 125Hz, 250Hz, 500Hz, 1k, 2k, 4k, 8k, 16k
}

export interface AudioEngineState {
  isInitialized: boolean;
  bands: number[];
  currentPreset: string;
  bassBoost: number;
  surroundSound: boolean;
}
