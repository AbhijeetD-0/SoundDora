import React, { useState, useEffect, useRef } from 'react';
import { useSoundora } from './SoundoraPlayerContext';
import {
  ChevronDown,
  Heart,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Sliders,
  Download,
  CheckCircle,
  Sparkles,
  ListMusic,
  FileText,
  Radio,
  Volume2,
  VolumeX,
  Share2,
  Trash2,
  Layers,
  Music,
  Gauge,
  Flame,
  Info,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MoodCategory, Track } from '../types';

export const FullscreenPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    queue,
    repeatMode,
    isShuffle,
    moodLockEnabled,
    currentMood,
    lyrics,
    lyricsLoading,
    likedTrackIds,
    downloadedTrackIds,
    downloadProgress,
    isFullscreenPlayerOpen,
    setIsFullscreenPlayerOpen,
    togglePlayPause,
    seekTo,
    setVolume,
    nextTrack,
    previousTrack,
    toggleMoodLock,
    setMood,
    toggleRepeat,
    toggleShuffle,
    toggleLike,
    downloadTrack,
    deleteDownloadedTrack,
    setIsEqualizerOpen,
    playTrack,
    removeFromQueue,
    clearQueue,
  } = useSoundora();

  const [activeTab, setActiveTab] = useState<'queue' | 'lyrics' | 'related'>('queue');
  const [isLyricsSyncedView, setIsLyricsSyncedView] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const lyricsContainerRef = useRef<HTMLDivElement | null>(null);

  // Find active lyric line
  const activeLyricIndex = lyrics?.lines?.findIndex((line, idx) => {
    const nextLine = lyrics.lines[idx + 1];
    if (nextLine) {
      return currentTime >= line.time && currentTime < nextLine.time;
    }
    return currentTime >= line.time;
  }) ?? -1;

  // Auto-scroll synchronized lyrics (All hooks placed unconditionally before any return)
  useEffect(() => {
    if (
      isFullscreenPlayerOpen &&
      activeTab === 'lyrics' &&
      isLyricsSyncedView &&
      lyricsContainerRef.current &&
      activeLyricIndex >= 0
    ) {
      const activeElement = lyricsContainerRef.current.children[activeLyricIndex] as HTMLElement;
      if (activeElement) {
        activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [activeLyricIndex, activeTab, isLyricsSyncedView, isFullscreenPlayerOpen]);

  if (!currentTrack || !isFullscreenPlayerOpen) return null;

  const isLiked = likedTrackIds.has(currentTrack.id);
  const isDownloaded = downloadedTrackIds.has(currentTrack.id);
  const isDownloading = downloadProgress[currentTrack.id] !== undefined;

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const moodLabels: { [key in MoodCategory]: string } = {
    all: 'All Vibes',
    sad_acoustic: 'Sad / Acoustic',
    chill: 'Chill & Lo-Fi',
    workout: 'High Workout',
    focus: 'Deep Focus',
    romantic: 'Romantic',
    party: 'Party Hype',
    indie: 'Indie Mood',
  };

  return (
    <motion.div
      id="soundora-fullscreen-player"
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 28, stiffness: 280 }}
      className="fixed inset-0 z-50 flex flex-col bg-[#121212] text-white overflow-hidden"
    >
      {/* Background Ambient Glow Mesh */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full bg-[#FF1744]/15 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[300px] w-[300px] rounded-full bg-[#E91E63]/10 blur-[100px]" />

      {/* Top Header Bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-white/5">
        <button
          id="fullscreen-close-btn"
          onClick={() => setIsFullscreenPlayerOpen(false)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-[#9E9E9E] hover:bg-white/10 hover:text-white transition-colors"
          title="Minimize"
        >
          <ChevronDown className="h-6 w-6" />
        </button>

        <div className="flex flex-col items-center">
          <span className="text-[11px] uppercase tracking-widest font-semibold text-[#83B3B3]">
            Playing from Soundora
          </span>
          <span className="text-xs font-medium text-white/80 flex items-center gap-1.5">
            <Radio className="h-3 w-3 text-[#FF1744]" />
            {currentTrack.genre || 'YouTube Music Stream'}
          </span>
        </div>

        <button
          id="fullscreen-eq-btn"
          onClick={() => setIsEqualizerOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-[#9E9E9E] hover:bg-white/10 hover:text-white transition-colors"
          title="Equalizer & Bass Boost"
        >
          <Sliders className="h-5 w-5 text-[#FF1744]" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 overflow-y-auto px-6 py-4 flex flex-col items-center max-w-2xl mx-auto w-full">
        {/* Album Artwork Section */}
        <div className="relative my-auto w-full max-w-[280px] sm:max-w-[340px] aspect-square flex items-center justify-center">
          <div
            className={`relative h-full w-full rounded-3xl overflow-hidden shadow-2xl border border-white/10 transition-all duration-700 ${
              isPlaying ? 'soundora-card-glow scale-100' : 'scale-95 opacity-90'
            }`}
          >
            <img
              src={currentTrack.thumbnailLarge || currentTrack.thumbnail}
              alt={currentTrack.title}
              className="h-full w-full object-cover select-none"
            />
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          </div>

          {/* Offline / Downloaded Badge on Album Art */}
          {isDownloaded && (
            <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-[#121212]/80 backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold text-emerald-400 border border-emerald-500/30">
              <CheckCircle className="h-3.5 w-3.5" />
              Offline
            </div>
          )}
        </div>

        {/* Track Info & Like / Download Row */}
        <div className="w-full mt-6 flex items-center justify-between">
          <div className="flex-1 min-w-0 pr-4">
            <h1 className="text-xl sm:text-2xl font-bold text-white truncate tracking-tight">
              {currentTrack.title}
            </h1>
            <p className="text-sm sm:text-base font-medium text-[#9E9E9E] truncate mt-0.5">
              {currentTrack.artist} &bull; {currentTrack.album}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Download Button */}
            <button
              id="fullscreen-download-btn"
              onClick={() => {
                if (isDownloaded) {
                  deleteDownloadedTrack(currentTrack.id);
                } else {
                  downloadTrack(currentTrack);
                }
              }}
              disabled={isDownloading}
              className={`flex h-11 w-11 items-center justify-center rounded-full transition-all ${
                isDownloaded
                  ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                  : 'bg-white/5 text-[#9E9E9E] hover:bg-white/10 hover:text-white'
              }`}
              title={isDownloaded ? 'Downloaded (Offline Ready)' : 'Download for Offline Listening'}
            >
              {isDownloading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#FF1744] border-t-transparent" />
              ) : isDownloaded ? (
                <CheckCircle className="h-5 w-5" />
              ) : (
                <Download className="h-5 w-5" />
              )}
            </button>

            {/* Like Button */}
            <button
              id="fullscreen-like-btn"
              onClick={() => toggleLike(currentTrack)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/5 text-[#9E9E9E] hover:bg-white/10 transition-colors"
              title={isLiked ? 'Unlike' : 'Like'}
            >
              <Heart
                className={`h-5 w-5 transition-transform active:scale-125 ${
                  isLiked ? 'fill-[#FF1744] text-[#FF1744]' : 'hover:text-white'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Custom Crimson Seekbar */}
        <div className="w-full mt-6">
          <div className="relative flex items-center">
            <input
              id="fullscreen-seekbar"
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/15 accent-[#FF1744] focus:outline-none"
            />
          </div>
          <div className="flex justify-between text-xs font-medium text-[#9E9E9E] mt-1.5 px-0.5">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Playback Controls Row */}
        <div className="w-full flex items-center justify-between mt-4 px-2">
          {/* Shuffle Toggle */}
          <button
            id="fullscreen-shuffle-btn"
            onClick={toggleShuffle}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              isShuffle ? 'text-[#FF1744] bg-[#FF1744]/15' : 'text-[#9E9E9E] hover:text-white'
            }`}
            title="Shuffle"
          >
            <Shuffle className="h-5 w-5" />
          </button>

          {/* Previous Track */}
          <button
            id="fullscreen-prev-btn"
            onClick={previousTrack}
            className="flex h-12 w-12 items-center justify-center rounded-full text-white hover:bg-white/10 transition-colors active:scale-95"
            title="Previous"
          >
            <SkipBack className="h-7 w-7" />
          </button>

          {/* Play / Pause Main Crimson Gradient Button */}
          <button
            id="fullscreen-main-play-btn"
            onClick={togglePlayPause}
            className="flex h-16 w-16 items-center justify-center rounded-full soundora-gradient-bg text-white shadow-xl soundora-active-glow transition-transform active:scale-90 hover:scale-105"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="h-8 w-8 fill-white" />
            ) : (
              <Play className="h-8 w-8 fill-white ml-1" />
            )}
          </button>

          {/* Next Track */}
          <button
            id="fullscreen-next-btn"
            onClick={nextTrack}
            className="flex h-12 w-12 items-center justify-center rounded-full text-white hover:bg-white/10 transition-colors active:scale-95"
            title="Next"
          >
            <SkipForward className="h-7 w-7" />
          </button>

          {/* Repeat Toggle */}
          <button
            id="fullscreen-repeat-btn"
            onClick={toggleRepeat}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              repeatMode !== 'off' ? 'text-[#FF1744] bg-[#FF1744]/15' : 'text-[#9E9E9E] hover:text-white'
            }`}
            title={`Repeat: ${repeatMode}`}
          >
            {repeatMode === 'one' ? <Repeat1 className="h-5 w-5" /> : <Repeat className="h-5 w-5" />}
          </button>
        </div>

        {/* Volume Slider Bar */}
        <div className="w-full flex items-center gap-3 mt-5 px-4">
          <button
            onClick={() => {
              if (isMuted) {
                setVolume(0.8);
                setIsMuted(false);
              } else {
                setVolume(0);
                setIsMuted(true);
              }
            }}
            className="text-[#9E9E9E] hover:text-white transition-colors"
          >
            {volume === 0 || isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <input
            id="fullscreen-volume-slider"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(Number(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-white/15 accent-[#FF1744]"
          />
        </div>

        {/* Bottom Drawer Tabs: [UP NEXT, LYRICS, RELATED] */}
        <div className="w-full mt-8 rounded-3xl bg-[#1E1E1E]/90 border border-white/10 p-4 shadow-xl mb-4">
          {/* Tab Selector Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('queue')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  activeTab === 'queue'
                    ? 'soundora-gradient-bg text-white shadow-md'
                    : 'text-[#9E9E9E] hover:text-white'
                }`}
              >
                <ListMusic className="h-3.5 w-3.5" />
                UP NEXT
                {queue.length > 0 && (
                  <span className="ml-1 rounded-full bg-black/30 px-1.5 py-0.2 text-[10px]">
                    {queue.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('lyrics')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  activeTab === 'lyrics'
                    ? 'soundora-gradient-bg text-white shadow-md'
                    : 'text-[#9E9E9E] hover:text-white'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                LYRICS
              </button>

              <button
                onClick={() => setActiveTab('related')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  activeTab === 'related'
                    ? 'soundora-gradient-bg text-white shadow-md'
                    : 'text-[#9E9E9E] hover:text-white'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                RELATED
              </button>
            </div>

            {/* Tab 1 Badge: Mood-Lock Indicator */}
            {activeTab === 'queue' && (
              <button
                onClick={toggleMoodLock}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                  moodLockEnabled
                    ? 'border-[#FF1744]/60 bg-[#FF1744]/15 text-[#FF1744]'
                    : 'border-white/10 bg-white/5 text-[#9E9E9E]'
                }`}
                title="When active, keeps the autoplay queue strictly locked to the current mood"
              >
                <Sparkles className="h-3 w-3" />
                {moodLockEnabled ? 'Mood-Lock: ON' : 'Mood-Lock: OFF'}
              </button>
            )}
          </div>

          {/* Tab 1: UP NEXT QUEUE */}
          {activeTab === 'queue' && (
            <div className="space-y-3">
              {/* Mood Filter Pill bar */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] scrollbar-none">
                <span className="text-[#83B3B3] font-medium flex-shrink-0 mr-1">Mood Filter:</span>
                {(['all', 'sad_acoustic', 'chill', 'workout', 'romantic', 'focus', 'party'] as MoodCategory[]).map(
                  (mood) => (
                    <button
                      key={mood}
                      onClick={() => setMood(mood)}
                      className={`flex-shrink-0 px-2.5 py-1 rounded-full font-medium transition-all ${
                        currentMood === mood
                          ? 'bg-[#FF1744] text-white'
                          : 'bg-white/5 text-[#9E9E9E] hover:bg-white/10'
                      }`}
                    >
                      {moodLabels[mood]}
                    </button>
                  )
                )}
              </div>

              {/* Queue List */}
              {queue.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#9E9E9E]">
                  No songs in queue. Generating mood-locked YouTube Music recommendations...
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                  {queue.map((track, idx) => (
                    <div
                      key={`${track.id}-${idx}`}
                      onClick={() => {
                        const newQ = queue.filter((_, i) => i !== idx);
                        playTrack(track, newQ);
                      }}
                      className="group flex items-center justify-between rounded-xl bg-white/5 p-2 transition-all hover:bg-white/10 cursor-pointer border border-transparent hover:border-[#FF1744]/30"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-semibold text-[#83B3B3] w-4 text-center">
                          {idx + 1}
                        </span>
                        <img
                          src={track.thumbnail}
                          alt={track.title}
                          className="h-10 w-10 rounded-lg object-cover flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-white group-hover:text-[#FF1744]">
                            {track.title}
                          </p>
                          <p className="truncate text-[11px] text-[#9E9E9E]">
                            {track.artist}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-[10px] rounded-full bg-white/5 px-2 py-0.5 text-[#83B3B3]">
                          {track.mood.replace('_', ' ')}
                        </span>
                        <span className="text-xs text-[#9E9E9E]">
                          {track.durationFormatted}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFromQueue(idx);
                          }}
                          className="p-1 text-[#9E9E9E] hover:text-[#FF1744] transition-colors"
                          title="Remove"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {queue.length > 0 && (
                <div className="flex justify-end pt-1">
                  <button
                    onClick={clearQueue}
                    className="text-[11px] font-medium text-[#9E9E9E] hover:text-[#FF1744] transition-colors"
                  >
                    Clear Up Next Queue
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: SYNCHRONIZED LYRICS */}
          {activeTab === 'lyrics' && (
            <div className="space-y-3">
              {/* Lyrics Mode Switch */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#83B3B3]">
                  {lyrics?.source || 'YouTube Music Synced Engine'}
                </span>
                <button
                  onClick={() => setIsLyricsSyncedView(!isLyricsSyncedView)}
                  className="text-xs text-[#FF1744] hover:underline"
                >
                  {isLyricsSyncedView ? 'Switch to Plain Text' : 'Switch to Synced View'}
                </button>
              </div>

              {lyricsLoading ? (
                <div className="py-10 text-center">
                  <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#FF1744] border-t-transparent" />
                  <p className="text-xs text-[#9E9E9E] mt-2">Loading lyrics...</p>
                </div>
              ) : isLyricsSyncedView && lyrics?.isSynced && lyrics.lines.length > 0 ? (
                <div
                  ref={lyricsContainerRef}
                  className="max-h-64 overflow-y-auto space-y-4 py-4 text-center select-none scroll-smooth"
                >
                  {lyrics.lines.map((line, idx) => {
                    const isActive = idx === activeLyricIndex;
                    return (
                      <p
                        key={idx}
                        onClick={() => seekTo(line.time)}
                        className={`cursor-pointer text-sm sm:text-base font-semibold transition-all duration-300 ${
                          isActive
                            ? 'text-white scale-110 font-bold soundora-gradient-text'
                            : 'text-[#9E9E9E]/60 hover:text-white/80'
                        }`}
                      >
                        {line.text}
                      </p>
                    );
                  })}
                </div>
              ) : (
                <div className="max-h-64 overflow-y-auto whitespace-pre-line text-center text-sm font-medium leading-relaxed text-[#9E9E9E] py-2">
                  {lyrics?.plainText || 'No lyrics available for this song.'}
                </div>
              )}
            </div>
          )}

          {/* Tab 3: RELATED & AUDIO DNA */}
          {activeTab === 'related' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-white/5 p-2.5 text-center">
                  <div className="flex items-center justify-center gap-1 text-[#FF1744] mb-1">
                    <Gauge className="h-4 w-4" />
                    <span className="text-[10px] font-bold uppercase">Tempo</span>
                  </div>
                  <span className="text-sm font-bold text-white">
                    {currentTrack.bpm || 112} BPM
                  </span>
                </div>

                <div className="rounded-xl bg-white/5 p-2.5 text-center">
                  <div className="flex items-center justify-center gap-1 text-[#E91E63] mb-1">
                    <Flame className="h-4 w-4" />
                    <span className="text-[10px] font-bold uppercase">Energy</span>
                  </div>
                  <span className="text-sm font-bold text-white">
                    {Math.round((currentTrack.energy || 0.6) * 100)}%
                  </span>
                </div>

                <div className="rounded-xl bg-white/5 p-2.5 text-center">
                  <div className="flex items-center justify-center gap-1 text-[#83B3B3] mb-1">
                    <Music className="h-4 w-4" />
                    <span className="text-[10px] font-bold uppercase">Acoustic</span>
                  </div>
                  <span className="text-sm font-bold text-white">
                    {Math.round((currentTrack.acousticness || 0.5) * 100)}%
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <span className="text-xs font-semibold text-[#83B3B3] block mb-2">
                  Vibe & Genre Matching
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-[#FF1744]/20 text-[#FF1744] px-3 py-1 text-xs font-medium">
                    #{currentTrack.mood}
                  </span>
                  <span className="rounded-full bg-white/10 text-white px-3 py-1 text-xs font-medium">
                    #{currentTrack.genre}
                  </span>
                  <span className="rounded-full bg-white/10 text-white px-3 py-1 text-xs font-medium">
                    #YouTubeMusicRadio
                  </span>
                  <span className="rounded-full bg-white/10 text-white px-3 py-1 text-xs font-medium">
                    #SoundoraHighFidelity
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
