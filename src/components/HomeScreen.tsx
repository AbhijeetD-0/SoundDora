import React, { useState, useEffect } from 'react';
import { useSoundora } from './SoundoraPlayerContext';
import {
  Play,
  Heart,
  Sliders,
  Sparkles,
  Smartphone,
  Flame,
  Radio,
  Music2,
  Clock,
  CheckCircle,
  Download,
  Share2,
  ChevronRight,
} from 'lucide-react';
import { MoodCategory, Track, HomeShelf } from '../types';
import { api } from '../services/api';

export const HomeScreen: React.FC = () => {
  const {
    playTrack,
    currentTrack,
    isPlaying,
    togglePlayPause,
    likedTrackIds,
    toggleLike,
    downloadTrack,
    downloadedTrackIds,
    downloadProgress,
    currentMood,
    setMood,
    moodLockEnabled,
    toggleMoodLock,
    setIsEqualizerOpen,
    setIsCapacitorModalOpen,
  } = useSoundora();

  const [shelves, setShelves] = useState<HomeShelf[]>([]);
  const [allTracks, setAllTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);

  // Dynamic greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning, Abir';
    if (hour < 18) return 'Good Afternoon, Abir';
    return 'Good Evening, Abir';
  };

  useEffect(() => {
    api.getHome()
      .then((data) => {
        setShelves(data.shelves || []);
        setAllTracks(data.allTracks || []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const moodChips: { id: MoodCategory; label: string; icon: string }[] = [
    { id: 'all', label: 'All', icon: '✨' },
    { id: 'chill', label: 'Chill & Lo-Fi', icon: '☕' },
    { id: 'workout', label: 'Workout Energy', icon: '⚡' },
    { id: 'focus', label: 'Focus & Study', icon: '🧠' },
    { id: 'romantic', label: 'Romance & Heart', icon: '💖' },
    { id: 'sad_acoustic', label: 'Sad/Acoustic', icon: '🌧️' },
    { id: 'party', label: 'Party & Desi', icon: '🎉' },
  ];

  const filteredTracks = currentMood === 'all'
    ? allTracks
    : allTracks.filter((t) => t.mood === currentMood);

  const heroTrack = filteredTracks[0] || allTracks[0];
  const favoriteTracks = allTracks.filter((t) => likedTrackIds.has(t.id)).slice(0, 6);

  return (
    <div id="soundora-home-screen" className="pb-36 pt-4 px-4 sm:px-6 max-w-5xl mx-auto space-y-8">
      {/* Header & Greetings */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#FF1744] animate-ping" />
            <span className="text-xs font-semibold uppercase tracking-widest text-[#FF1744]">
              Soundora &bull; India Live Feed
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
            {getGreeting()}
          </h1>
          <p className="text-xs sm:text-sm text-[#9E9E9E]">
            Feel the Music. Live the Moment.
          </p>
        </div>

        {/* Top Header Controls: EQ & APK Guide */}
        <div className="flex items-center gap-2.5">
          <button
            id="home-eq-trigger"
            onClick={() => setIsEqualizerOpen(true)}
            className="flex items-center gap-2 rounded-full bg-[#1E1E1E] px-3.5 py-2 text-xs font-semibold text-white border border-white/10 hover:border-[#FF1744]/40 hover:bg-white/5 transition-all shadow-md"
          >
            <Sliders className="h-4 w-4 text-[#FF1744]" />
            <span>Equalizer</span>
          </button>

          <button
            id="home-apk-trigger"
            onClick={() => setIsCapacitorModalOpen(true)}
            className="flex items-center gap-1.5 rounded-full soundora-gradient-bg px-3.5 py-2 text-xs font-semibold text-white shadow-lg soundora-active-glow hover:opacity-90 transition-all"
          >
            <Smartphone className="h-4 w-4" />
            <span>Android APK</span>
          </button>
        </div>
      </div>

      {/* Mood Chips Filter Bar */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#83B3B3]">
            Filter by Mood
          </span>
          <button
            onClick={toggleMoodLock}
            className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full transition-colors ${
              moodLockEnabled
                ? 'text-[#FF1744] bg-[#FF1744]/10 border border-[#FF1744]/30'
                : 'text-[#9E9E9E] bg-white/5'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            Mood-Lock: {moodLockEnabled ? 'Strict' : 'Off'}
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {moodChips.map((chip) => {
            const isSelected = currentMood === chip.id;
            return (
              <button
                key={chip.id}
                id={`mood-chip-${chip.id}`}
                onClick={() => setMood(chip.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                  isSelected
                    ? 'soundora-gradient-bg text-white shadow-lg soundora-active-glow'
                    : 'bg-[#1E1E1E] text-[#9E9E9E] hover:text-white hover:bg-white/10 border border-white/5'
                }`}
              >
                <span>{chip.icon}</span>
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* "Mixed for you" Hero Banner */}
      {heroTrack && (
        <div
          id="soundora-hero-banner"
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#FF1744]/20 via-[#E91E63]/15 to-[#1E1E1E] border border-white/10 p-6 sm:p-8 shadow-2xl"
        >
          {/* Subtle Ambient Background image */}
          <img
            src={heroTrack.thumbnailLarge || heroTrack.thumbnail}
            alt=""
            className="absolute -right-10 -bottom-10 h-72 w-72 rounded-full object-cover opacity-20 blur-2xl pointer-events-none"
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-md">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FF1744]/20 px-3 py-1 text-xs font-semibold text-[#FF1744]">
                <Flame className="h-3.5 w-3.5" />
                Featured &bull; {heroTrack.genre}
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {heroTrack.title}
              </h2>
              <p className="text-sm font-medium text-[#9E9E9E]">
                {heroTrack.artist} &bull; {heroTrack.album}
              </p>

              <div className="flex items-center gap-3 pt-2">
                <button
                  id="hero-play-btn"
                  onClick={() => {
                    if (currentTrack?.id === heroTrack.id) {
                      togglePlayPause();
                    } else {
                      playTrack(heroTrack, filteredTracks);
                    }
                  }}
                  className="flex items-center gap-2 rounded-full soundora-gradient-bg px-6 py-3 text-sm font-bold text-white shadow-xl soundora-active-glow hover:scale-105 transition-transform"
                >
                  {currentTrack?.id === heroTrack.id && isPlaying ? (
                    <>Pause Stream</>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-white" />
                      Play Now
                    </>
                  )}
                </button>

                <button
                  id="hero-like-btn"
                  onClick={() => toggleLike(heroTrack)}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                >
                  <Heart
                    className={`h-5 w-5 ${
                      likedTrackIds.has(heroTrack.id) ? 'fill-[#FF1744] text-[#FF1744]' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Thumbnail Card Preview */}
            <div className="relative h-40 w-40 sm:h-48 sm:w-48 flex-shrink-0 self-center sm:self-auto">
              <img
                src={heroTrack.thumbnailLarge || heroTrack.thumbnail}
                alt={heroTrack.title}
                className="h-full w-full rounded-2xl object-cover shadow-2xl border border-white/10"
              />
              <div className="absolute bottom-2 right-2 rounded-full bg-black/70 backdrop-blur-sm px-2 py-0.5 text-[10px] font-semibold text-white">
                {heroTrack.durationFormatted}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* YouTube Music Horizontal Scroll Shelves */}
      {shelves.length > 0 && currentMood === 'all' && (
        <div className="space-y-8">
          {shelves.map((shelf) => (
            <div key={shelf.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Radio className="h-4 w-4 text-[#FF1744]" />
                    {shelf.title}
                  </h3>
                  {shelf.description && (
                    <p className="text-xs text-[#9E9E9E] mt-0.5">
                      {shelf.description}
                    </p>
                  )}
                </div>
                <span className="text-xs text-[#83B3B3]">
                  {shelf.tracks.length} tracks
                </span>
              </div>

              {/* Horizontal Scrollable Row */}
              <div className="flex gap-4 overflow-x-auto pb-3 scrollbar-thin scrollbar-thumb-white/10">
                {shelf.tracks.map((track) => {
                  const isCurrentlyPlaying = currentTrack?.id === track.id && isPlaying;
                  return (
                    <div
                      key={track.id}
                      onClick={() => playTrack(track, shelf.tracks)}
                      className="group flex-shrink-0 w-36 sm:w-44 flex flex-col rounded-2xl bg-[#1E1E1E] p-3 transition-all hover:bg-white/10 cursor-pointer border border-white/5 hover:border-[#FF1744]/30"
                    >
                      <div className="relative aspect-square w-full overflow-hidden rounded-xl mb-2.5">
                        <img
                          src={track.thumbnailLarge || track.thumbnail}
                          alt={track.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full soundora-gradient-bg text-white shadow-lg">
                            <Play className="h-4 w-4 fill-white ml-0.5" />
                          </div>
                        </div>
                        {isCurrentlyPlaying && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-[1px]">
                            <div className="flex items-end gap-0.5 h-4">
                              <span className="w-1 bg-[#FF1744] rounded-full animate-wave-1"></span>
                              <span className="w-1 bg-[#E91E63] rounded-full animate-wave-2"></span>
                              <span className="w-1 bg-[#FF1744] rounded-full animate-wave-3"></span>
                            </div>
                          </div>
                        )}
                      </div>

                      <p className={`truncate text-xs sm:text-sm font-semibold ${
                        currentTrack?.id === track.id ? 'text-[#FF1744]' : 'text-white'
                      }`}>
                        {track.title}
                      </p>
                      <p className="truncate text-[11px] text-[#9E9E9E] mt-0.5">
                        {track.artist}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* "Your Favorites" Section */}
      {favoriteTracks.length > 0 && (
        <div id="soundora-favorites-section" className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Heart className="h-5 w-5 text-[#FF1744] fill-[#FF1744]" />
              Your Favorites
            </h3>
            <span className="text-xs text-[#9E9E9E]">
              {likedTrackIds.size} tracks saved
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {favoriteTracks.map((track) => {
              const isCurrentlyPlaying = currentTrack?.id === track.id && isPlaying;
              return (
                <div
                  key={track.id}
                  onClick={() => playTrack(track, allTracks)}
                  className="group flex items-center justify-between rounded-2xl bg-[#1E1E1E] p-3 transition-all hover:bg-white/10 cursor-pointer border border-white/5 hover:border-[#FF1744]/30"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative h-12 w-12 flex-shrink-0">
                      <img
                        src={track.thumbnail}
                        alt={track.title}
                        className="h-full w-full rounded-xl object-cover"
                      />
                      {isCurrentlyPlaying && (
                        <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/50">
                          <div className="flex items-end gap-0.5 h-4">
                            <span className="w-1 bg-[#FF1744] rounded-full animate-wave-1"></span>
                            <span className="w-1 bg-[#E91E63] rounded-full animate-wave-2"></span>
                            <span className="w-1 bg-[#FF1744] rounded-full animate-wave-3"></span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className={`truncate text-sm font-semibold ${
                        currentTrack?.id === track.id ? 'text-[#FF1744]' : 'text-white'
                      }`}>
                        {track.title}
                      </p>
                      <p className="truncate text-xs text-[#9E9E9E]">
                        {track.artist}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => toggleLike(track)}
                      className="p-2 text-[#9E9E9E] hover:text-[#FF1744]"
                    >
                      <Heart className="h-4 w-4 fill-[#FF1744] text-[#FF1744]" />
                    </button>
                    <button
                      onClick={() => playTrack(track, allTracks)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-white hover:soundora-gradient-bg transition-colors"
                    >
                      <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filtered Track Grid (When mood chip is selected) */}
      {currentMood !== 'all' && (
        <div id="soundora-mood-recommended" className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Radio className="h-5 w-5 text-[#E91E63]" />
              {moodChips.find((c) => c.id === currentMood)?.label} Tracks
            </h3>
            <span className="text-xs text-[#83B3B3]">
              {filteredTracks.length} tracks
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredTracks.map((track) => {
              const isCurrentlyPlaying = currentTrack?.id === track.id && isPlaying;
              const isDownloaded = downloadedTrackIds.has(track.id);

              return (
                <div
                  key={track.id}
                  onClick={() => playTrack(track, filteredTracks)}
                  className="group relative flex flex-col rounded-2xl bg-[#1E1E1E] p-3 transition-all hover:bg-white/10 cursor-pointer border border-white/5 hover:border-[#FF1744]/30 hover:shadow-xl"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl mb-3">
                    <img
                      src={track.thumbnailLarge || track.thumbnail}
                      alt={track.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full soundora-gradient-bg text-white shadow-lg">
                        <Play className="h-5 w-5 fill-white ml-0.5" />
                      </div>
                    </div>

                    {isDownloaded && (
                      <div className="absolute top-2 right-2 rounded-full bg-black/70 p-1 text-emerald-400">
                        <CheckCircle className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col flex-1 justify-between">
                    <div>
                      <p className={`truncate text-sm font-semibold ${
                        currentTrack?.id === track.id ? 'text-[#FF1744]' : 'text-white'
                      }`}>
                        {track.title}
                      </p>
                      <p className="truncate text-xs text-[#9E9E9E] mt-0.5">
                        {track.artist}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 mt-2 border-t border-white/5 text-[11px] text-[#83B3B3]">
                      <span>{track.genre}</span>
                      <span>{track.durationFormatted}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
