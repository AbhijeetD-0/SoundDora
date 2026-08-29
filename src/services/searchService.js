/**
 * Soundora Real-time Search Service
 * Directly interfaces with the live YouTube Music regional database
 */

import { getApiUrl } from './apiConfig';

export const searchService = {
  /**
   * Performs live search for songs, albums, artists, or playlists
   */
  async search(query, filter = 'all') {
    const trimmed = (query || '').trim();
    if (!trimmed) {
      return { tracks: [], suggestions: [], total: 0 };
    }

    try {
      const res = await fetch(
        getApiUrl(`/api/search?q=${encodeURIComponent(trimmed)}&filter=${encodeURIComponent(filter)}`)
      );
      if (!res.ok) {
        throw new Error(`Search request failed with status ${res.status}`);
      }
      const data = await res.json();
      return {
        tracks: data.tracks || [],
        suggestions: data.suggestions || [],
        total: data.total || (data.tracks ? data.tracks.length : 0),
      };
    } catch (err) {
      console.warn('searchService.search error:', err);
      return { tracks: [], suggestions: [], total: 0 };
    }
  },

  /**
   * Fetches real-time suggestions
   */
  async getSuggestions(query) {
    const trimmed = (query || '').trim();
    if (!trimmed) return [];

    try {
      const res = await fetch(getApiUrl(`/api/search?q=${encodeURIComponent(trimmed)}`));
      if (res.ok) {
        const data = await res.json();
        return data.suggestions || [
          trimmed,
          `${trimmed} live`,
          `${trimmed} acoustic`,
          `${trimmed} lyrics`,
        ];
      }
    } catch (e) {
      console.warn('searchService.getSuggestions error:', e);
    }
    return [trimmed, `${trimmed} song`, `${trimmed} music`];
  },

  /**
   * Fetches the YouTube Music watch playlist radio queue
   */
  async getRadioQueue(videoId, moodLock = true, targetMood = '', title = '', artist = '') {
    if (!videoId) return { queue: [], autoplayNext: null };
    try {
      let url = `/api/radio/${encodeURIComponent(videoId)}?moodLock=${moodLock}&targetMood=${encodeURIComponent(targetMood || '')}`;
      if (title) url += `&title=${encodeURIComponent(title)}`;
      if (artist) url += `&artist=${encodeURIComponent(artist)}`;
      const res = await fetch(getApiUrl(url));
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('searchService.getRadioQueue error:', err);
    }
    return { queue: [], autoplayNext: null };
  },
};

export default searchService;
