import React, { useState, useEffect, useRef } from 'react';
import { useSoundora } from './SoundoraPlayerContext';
import { api } from '../services/api';
import { Track } from '../types';
import {
  Search as SearchIcon,
  X,
  Clock,
  TrendingUp,
  Play,
  Plus,
  Sparkles,
  Music,
  Check,
} from 'lucide-react';

export const SearchScreen: React.FC = () => {
  const { playTrack, addToQueue, currentTrack, isPlaying } = useSoundora();
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Adele Acoustic',
    'Olivia Rodrigo drivers license',
    'Lo-Fi Study Beats',
    'Synthwave Workout',
  ]);
  const [isSearching, setIsSearching] = useState(false);
  const [addedTrackId, setAddedTrackId] = useState<string | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Instant Search with debounce
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim()) {
      setSearchResults([]);
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const [searchData, suggestionData] = await Promise.all([
          api.search(query),
          api.getSuggestions(query),
        ]);
        setSearchResults(searchData.tracks || []);
        setSuggestions(suggestionData || []);
      } catch (err) {
        console.warn('Search query error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const handleSelectSearch = (term: string) => {
    setQuery(term);
    if (!recentSearches.includes(term)) {
      setRecentSearches((prev) => [term, ...prev.slice(0, 7)]);
    }
  };

  const handleQueueTrack = (track: Track) => {
    addToQueue(track);
    setAddedTrackId(track.id);
    setTimeout(() => setAddedTrackId(null), 1800);
  };

  const trendingSearches = [
    'Acoustic Heartbreak',
    'JVKE Golden Hour',
    'Blinding Lights Remix',
    'The Night We Met Lord Huron',
    'Cyberpunk 140 BPM',
    'Deep Binaural Study',
  ];

  return (
    <div id="soundora-search-screen" className="pb-36 pt-4 px-4 sm:px-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Search YouTube Music
        </h1>
        <p className="text-xs sm:text-sm text-[#9E9E9E]">
          Instantly stream any song, artist, album, or acoustic mood
        </p>
      </div>

      {/* Pill-shaped Instant Search Bar */}
      <div className="relative">
        <div className="relative flex items-center">
          <SearchIcon className="absolute left-4 h-5 w-5 text-[#FF1744]" />
          <input
            id="soundora-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tracks, artists, albums, or moods (e.g. 'Sad Acoustic Adele')"
            className="h-13 w-full rounded-full bg-[#1E1E1E] pl-12 pr-12 text-sm text-white placeholder-[#9E9E9E] border border-white/10 focus:border-[#FF1744] focus:outline-none shadow-lg transition-all"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-4 flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-[#9E9E9E] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Real-time Auto-complete Suggestions Dropdown */}
        {suggestions.length > 0 && query && (
          <div className="absolute top-14 left-0 right-0 z-20 rounded-2xl bg-[#1E1E1E]/95 backdrop-blur-md border border-white/10 p-2 shadow-2xl space-y-1">
            {suggestions.slice(0, 5).map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectSearch(suggestion)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#9E9E9E] hover:bg-white/10 hover:text-white transition-colors"
              >
                <SearchIcon className="h-3.5 w-3.5 text-[#FF1744]" />
                <span>{suggestion}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* When no active search query: Recent searches & Trending */}
      {!query && (
        <div className="space-y-6">
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#83B3B3] flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  Recent Searches
                </span>
                <button
                  onClick={() => setRecentSearches([])}
                  className="text-xs text-[#9E9E9E] hover:text-[#FF1744]"
                >
                  Clear History
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectSearch(term)}
                    className="flex items-center gap-1.5 rounded-full bg-[#1E1E1E] px-3.5 py-1.5 text-xs font-medium text-white border border-white/5 hover:border-[#FF1744]/40 hover:bg-white/10 transition-all"
                  >
                    <span>{term}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Trending Searches */}
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#83B3B3] flex items-center gap-1.5 mb-3">
              <TrendingUp className="h-3.5 w-3.5 text-[#FF1744]" />
              Trending Queries
            </span>

            <div className="flex flex-wrap gap-2">
              {trendingSearches.map((term, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSearch(term)}
                  className="flex items-center gap-1.5 rounded-full bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#9E9E9E] hover:text-white hover:soundora-gradient-bg transition-all"
                >
                  <Sparkles className="h-3 w-3 text-[#FF1744]" />
                  <span>{term}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Search Results Display */}
      {query && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#83B3B3]">
              {isSearching ? 'Searching YouTube Music...' : `Results for "${query}"`}
            </span>
            <span className="text-xs text-[#9E9E9E]">
              {searchResults.length} tracks found
            </span>
          </div>

          {isSearching ? (
            <div className="py-12 text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[#FF1744] border-t-transparent" />
              <p className="text-xs text-[#9E9E9E] mt-2">Connecting to YouTube Music audio index...</p>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="py-12 text-center rounded-2xl bg-[#1E1E1E] p-6 text-sm text-[#9E9E9E]">
              No tracks found matching "{query}". Try a different artist or mood keyword.
            </div>
          ) : (
            <div className="space-y-2">
              {searchResults.map((track) => {
                const isCurrentlyPlaying = currentTrack?.id === track.id && isPlaying;
                const isJustAdded = addedTrackId === track.id;

                return (
                  <div
                    key={track.id}
                    onClick={() => playTrack(track, searchResults)}
                    className="group flex items-center justify-between rounded-2xl bg-[#1E1E1E] p-3 transition-all hover:bg-white/10 cursor-pointer border border-white/5 hover:border-[#FF1744]/30"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={track.thumbnail}
                        alt={track.title}
                        className="h-12 w-12 rounded-xl object-cover flex-shrink-0"
                      />

                      <div className="min-w-0">
                        <p className={`truncate text-sm font-semibold ${
                          currentTrack?.id === track.id ? 'text-[#FF1744]' : 'text-white'
                        }`}>
                          {track.title}
                        </p>
                        <p className="truncate text-xs text-[#9E9E9E]">
                          {track.artist} &bull; {track.album}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleQueueTrack(track)}
                        className={`flex h-8 items-center gap-1 px-2.5 rounded-full text-xs font-semibold transition-all ${
                          isJustAdded
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-white/5 text-[#9E9E9E] hover:text-white hover:bg-white/10'
                        }`}
                        title="Add to Up Next Queue"
                      >
                        {isJustAdded ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Queued
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            Queue
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => playTrack(track, searchResults)}
                        className="flex h-9 w-9 items-center justify-center rounded-full soundora-gradient-bg text-white shadow-md transition-transform group-hover:scale-105"
                      >
                        <Play className="h-4 w-4 fill-white ml-0.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
