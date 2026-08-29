import { Track, MoodCategory, LyricsData, RadioResponse, HomeFeedResponse } from '../types';
import { getApiUrl } from './apiConfig';

export const api = {
  async getHome(): Promise<HomeFeedResponse> {
    try {
      const res = await fetch(getApiUrl('/api/home'));
      if (!res.ok) throw new Error('Home feed fetch failed');
      return await res.json();
    } catch (err) {
      console.warn('API getHome error, falling back to search:', err);
      const searchRes = await api.search('Top Bollywood Hits India');
      return {
        country: 'IN',
        language: 'hi, bn, pa, en',
        shelves: [
          {
            id: 'quick_picks',
            title: 'Quick Picks (India)',
            description: 'Hits tailored for you across Hindi, Bengali, Punjabi & English',
            tracks: searchRes.tracks || [],
          },
        ],
        quickPicks: searchRes.tracks || [],
        allTracks: searchRes.tracks || [],
      };
    }
  },

  async search(query: string, filter: 'all' | 'songs' | 'albums' | 'artists' | 'playlists' = 'all'): Promise<{ tracks: Track[]; suggestions: string[] }> {
    try {
      const res = await fetch(getApiUrl(`/api/search?q=${encodeURIComponent(query)}&filter=${filter}`));
      if (!res.ok) throw new Error('Search failed');
      return await res.json();
    } catch (err) {
      console.warn('API Search error, returning fallback results:', err);
      return { tracks: [], suggestions: [] };
    }
  },

  async getSuggestions(query: string): Promise<string[]> {
    if (!query || !query.trim()) return [];
    try {
      const res = await fetch(getApiUrl(`/api/suggestions?q=${encodeURIComponent(query.trim())}`));
      if (!res.ok) return [];
      const data = await res.json();
      return data?.suggestions || [];
    } catch {
      return [];
    }
  },

  async getStreamUrl(videoId: string): Promise<{ streamUrl: string; quality: string }> {
    try {
      const res = await fetch(getApiUrl(`/api/stream/${encodeURIComponent(videoId)}`));
      if (!res.ok) throw new Error('Stream extraction failed');
      return await res.json();
    } catch (err) {
      console.warn('Stream fetch error:', err);
      return {
        streamUrl: getApiUrl(`/api/stream/proxy/${encodeURIComponent(videoId)}`),
        quality: '320kbps High Quality',
      };
    }
  },

  async getRadioQueue(videoId: string, moodLock: boolean = true, targetMood?: MoodCategory): Promise<RadioResponse> {
    try {
      const params = new URLSearchParams();
      params.set('moodLock', moodLock ? 'true' : 'false');
      if (targetMood) params.set('targetMood', targetMood);
      
      const res = await fetch(getApiUrl(`/api/radio/${encodeURIComponent(videoId)}?${params.toString()}`));
      if (!res.ok) throw new Error('Radio fetch failed');
      return await res.json();
    } catch (err) {
      console.warn('Radio fetch error:', err);
      return {
        currentTrack: {
          id: videoId,
          videoId,
          title: 'Current Song',
          artist: 'Soundora Artist',
          album: 'Single',
          duration: 210,
          durationFormatted: '3:30',
          thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80',
          mood: targetMood || 'chill',
          genre: 'Pop',
        },
        queue: [],
        moodLock: targetMood || 'chill',
        filteredCount: 0,
        similarArtists: [],
      };
    }
  },

  async getLyrics(videoId: string, title?: string, artist?: string): Promise<LyricsData> {
    try {
      const params = new URLSearchParams();
      if (title) params.set('title', title);
      if (artist) params.set('artist', artist);
      const queryStr = params.toString() ? `?${params.toString()}` : '';
      const res = await fetch(getApiUrl(`/api/lyrics/${encodeURIComponent(videoId)}${queryStr}`));
      if (!res.ok) throw new Error('Lyrics fetch failed');
      return await res.json();
    } catch (err) {
      console.warn('Lyrics fetch error:', err);
      return {
        isSynced: false,
        lines: [],
        plainText: 'Lyrics are being loaded or not available for this track.',
      };
    }
  },

  async getTrending(country: string = 'US'): Promise<{ country: string; tracks: Track[]; total: number }> {
    try {
      const res = await fetch(getApiUrl(`/api/trending?country=${encodeURIComponent(country)}`));
      if (!res.ok) throw new Error('Trending fetch failed');
      return await res.json();
    } catch (err) {
      console.warn('Trending fetch error:', err);
      return { country, tracks: [], total: 0 };
    }
  },

  async getExploreData(): Promise<{
    topCharts: Track[];
    moodCollections: { id: MoodCategory; name: string; gradient: string; tracks: Track[] }[];
    featuredPlaylists: { id: string; title: string; description: string; cover: string; trackCount: number }[];
  }> {
    try {
      const res = await fetch(getApiUrl('/api/explore'));
      if (!res.ok) throw new Error('Explore fetch failed');
      return await res.json();
    } catch (err) {
      console.warn('Explore fetch error:', err);
      return { topCharts: [], moodCollections: [], featuredPlaylists: [] };
    }
  },
};

export default api;
