import React from 'react';
import { useSoundora } from './SoundoraPlayerContext';
import { Play, Pause, SkipForward, Heart, Music2, Sparkles, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';

export const MiniPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    togglePlayPause,
    nextTrack,
    likedTrackIds,
    toggleLike,
    setIsFullscreenPlayerOpen,
    moodLockEnabled,
  } = useSoundora();

  if (!currentTrack) return null;

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const isLiked = likedTrackIds.has(currentTrack.id);

  return (
    <motion.div
      id="soundora-mini-player"
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 50, opacity: 0 }}
      className="fixed bottom-[68px] left-0 right-0 z-40 mx-auto max-w-3xl px-3 sm:px-6"
    >
      <div
        onClick={() => setIsFullscreenPlayerOpen(true)}
        className="group relative cursor-pointer overflow-hidden rounded-2xl bg-[#1E1E1E]/95 backdrop-blur-xl border border-white/10 p-2.5 shadow-2xl transition-all duration-300 hover:border-[#FF1744]/40 hover:shadow-[#FF1744]/20"
      >
        {/* Top Progress Seek Line */}
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-white/10">
          <div
            className="h-full soundora-gradient-bg transition-all duration-150"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          {/* Album Cover Art + Playing Equalizer Animation */}
          <div className="relative flex-shrink-0">
            <img
              src={currentTrack.thumbnail}
              alt={currentTrack.title}
              className="h-12 w-12 rounded-xl object-cover shadow-md transition-transform duration-300 group-hover:scale-105"
            />
            {isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40 backdrop-blur-[1px]">
                <div className="flex items-end gap-[3px] h-5">
                  <span className="w-[3px] bg-[#FF1744] rounded-full animate-wave-1"></span>
                  <span className="w-[3px] bg-[#E91E63] rounded-full animate-wave-2"></span>
                  <span className="w-[3px] bg-[#FF1744] rounded-full animate-wave-3"></span>
                </div>
              </div>
            )}
          </div>

          {/* Track Info */}
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-semibold text-white group-hover:text-[#FF1744] transition-colors">
                {currentTrack.title}
              </span>
              {moodLockEnabled && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FF1744]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#FF1744]">
                  <Sparkles className="h-2.5 w-2.5" />
                  Locked
                </span>
              )}
            </div>
            <span className="truncate text-xs text-[#9E9E9E]">
              {currentTrack.artist}
            </span>
          </div>

          {/* Controls */}
          <div
            className="flex items-center gap-1 sm:gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Like Heart Button */}
            <button
              id="mini-player-like-btn"
              onClick={() => toggleLike(currentTrack)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#9E9E9E] transition-colors hover:bg-white/10 hover:text-white"
              title={isLiked ? 'Unlike' : 'Like'}
            >
              <Heart
                className={`h-4 w-4 transition-transform active:scale-125 ${
                  isLiked ? 'fill-[#FF1744] text-[#FF1744]' : ''
                }`}
              />
            </button>

            {/* Play / Pause Crimson Gradient Button */}
            <button
              id="mini-player-play-btn"
              onClick={togglePlayPause}
              className="flex h-10 w-10 items-center justify-center rounded-full soundora-gradient-bg text-white shadow-lg soundora-active-glow transition-transform active:scale-90 hover:opacity-95"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="h-5 w-5 fill-white" />
              ) : (
                <Play className="h-5 w-5 fill-white ml-0.5" />
              )}
            </button>

            {/* Next Track Button */}
            <button
              id="mini-player-next-btn"
              onClick={nextTrack}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#9E9E9E] transition-colors hover:bg-white/10 hover:text-white"
              title="Next Track"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
