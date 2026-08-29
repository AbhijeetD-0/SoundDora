import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Headphones,
  Video,
  Cast,
  MoreVertical,
  ThumbsUp,
  ThumbsDown,
  Quote,
  Plus,
  Share2,
  Shuffle,
  Repeat,
  SkipBack,
  SkipForward,
  Play,
  Pause,
  Menu,
  Sparkles,
  ListPlus,
  Volume2,
  VolumeX,
  Radio,
  Check,
  AlignLeft,
  Disc3,
} from 'lucide-react';

export const SoundoraNowPlaying = ({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume = 0.9,
  isMuted = false,
  queue = [],
  likedTrackIds = new Set(),
  isShuffle = false,
  isRepeat = false,
  isAutoplayEnabled = true,
  lyrics = { lines: [], plainText: '' },
  loadingLyrics = false,
  onClose,
  onPlayPause,
  onSeek,
  onNext,
  onPrevious,
  onToggleShuffle,
  onToggleRepeat,
  onToggleLike,
  onPlayFromQueue,
  onToggleAutoplay,
  onFetchMoreQueue,
  selectedMood = 'all',
}) => {
  // ----------------------------------------------------
  // DRAWER & SUB-VIEW STATE
  // ----------------------------------------------------
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeMediaMode, setActiveMediaMode] = useState('audio'); // 'audio' | 'video'
  const [showLyricsOverlay, setShowLyricsOverlay] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [queueFilter, setQueueFilter] = useState('all'); // 'all' | 'familiar' | 'popular' | 'discover' | 'deep_cuts'
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 2500);
  };

  const isLiked = currentTrack ? likedTrackIds.has(currentTrack?.videoId || currentTrack?.id) : false;

  // Infinite queue trigger: when queue drops to <= 3 tracks, automatically trigger auto-fetch
  useEffect(() => {
    if (Array.isArray(queue) && queue.length <= 3 && onFetchMoreQueue && currentTrack) {
      onFetchMoreQueue();
    }
  }, [queue.length, currentTrack, onFetchMoreQueue]);

  // Format seconds to mm:ss
  const formatTime = (secs) => {
    if (isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleSeekChange = (e) => {
    const val = parseFloat(e.target.value);
    const newTime = (val / 100) * duration;
    if (onSeek) onSeek(newTime);
  };

  const handleSaveMix = () => {
    showToast('Saved mix to your Soundora Library');
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share && currentTrack) {
      navigator.share({
        title: currentTrack?.title || 'Soundora Music',
        text: `Listen to ${currentTrack?.title || 'Song'} by ${currentTrack?.artist || 'Artist'} on Soundora`,
        url: window.location.href,
      }).catch(() => {});
    } else if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      showToast('Track link copied to clipboard');
    } else {
      showToast('Share link ready');
    }
  };

  // Filtered queue based on chips: [ All | Familiar | Popular | Discover | Deep cuts ]
  const safeQueue = Array.isArray(queue) ? queue : [];
  const filteredQueue = safeQueue.filter((item, idx) => {
    if (queueFilter === 'familiar') return idx % 2 === 0;
    if (queueFilter === 'popular') return idx < 8;
    if (queueFilter === 'discover') return idx >= 4;
    if (queueFilter === 'deep_cuts') return idx % 3 === 0;
    return true;
  });

  const mixName = currentTrack?.title ? `${currentTrack.title} mix` : 'My Radio mix';

  return (
    <div
      id="soundora-now-playing-screen"
      className="fixed inset-0 z-50 bg-[#030303] text-white flex flex-col overflow-hidden select-none animate-in fade-in duration-200"
    >
      {/* Dynamic Ambient Blurred Background */}
      {currentTrack && (
        <div
          className="absolute inset-0 bg-cover bg-center filter blur-3xl opacity-30 scale-125 pointer-events-none transition-all duration-700"
          style={{
            backgroundImage: `url(${currentTrack?.thumbnailLarge || currentTrack?.thumbnail || ''})`,
          }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-[#030303]/80 to-[#030303] pointer-events-none" />

      {/* ======================================================== */}
      {/* 1. TOP BAR */}
      {/* ======================================================== */}
      <header className="relative z-10 flex items-center justify-between px-4 py-3 sm:py-4">
        {/* Down Chevron Minimize */}
        <button
          onClick={onClose}
          className="p-2 text-white/90 hover:text-white rounded-full hover:bg-white/10 transition-colors"
          title="Minimize player"
        >
          <ChevronDown className="h-6 w-6" />
        </button>

        {/* Audio / Video Switcher Pill (Exact Replica) */}
        <div className="flex items-center bg-[#212121] border border-white/10 rounded-full p-1 shadow-inner backdrop-blur-md">
          <button
            onClick={() => setActiveMediaMode('audio')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
              activeMediaMode === 'audio'
                ? 'bg-white text-black font-bold shadow'
                : 'text-[#AAAAAA] hover:text-white'
            }`}
          >
            <Headphones className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Song</span>
          </button>
          <button
            onClick={() => setActiveMediaMode('video')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
              activeMediaMode === 'video'
                ? 'bg-white text-black font-bold shadow'
                : 'text-[#AAAAAA] hover:text-white'
            }`}
          >
            <Video className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Video</span>
          </button>
        </div>

        {/* Right Actions: Cast & 3-dot Menu */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => showToast('Cast is ready to connect with nearby speakers.')}
            className="p-2 text-white/90 hover:text-white rounded-full hover:bg-white/10 transition-colors"
            title="Cast to Device"
          >
            <Cast className="h-5 w-5" />
          </button>
          <button
            onClick={() => showToast(`${currentTrack?.title || 'Song'} &bull; ${currentTrack?.artist || 'Soundora'}`)}
            className="p-2 text-white/90 hover:text-white rounded-full hover:bg-white/10 transition-colors"
            title="More Options"
          >
            <MoreVertical className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* ======================================================== */}
      {/* 2. MAIN SECTION (COVER ART VIEW - DEFAULT) */}
      {/* ======================================================== */}
      <div className="relative z-10 flex-1 flex flex-col justify-between px-6 pb-2 max-w-md mx-auto w-full overflow-y-auto scrollbar-none">
        {/* Cover Artwork Card */}
        <div className="flex-1 flex items-center justify-center py-2 sm:py-4">
          <div className="relative aspect-square w-full max-w-[310px] sm:max-w-[340px] rounded-[24px] overflow-hidden shadow-2xl shadow-black/90 border border-white/10 group">
            <img
              src={
                currentTrack?.thumbnailLarge ||
                currentTrack?.thumbnail ||
                'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80'
              }
              alt={currentTrack?.title || 'Playing track'}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>

        {/* Song Title & Artist Header */}
        <div className="mt-1 mb-3">
          <div className="flex items-center justify-between">
            <div className="min-w-0 pr-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-1.5 truncate group cursor-pointer">
                <span className="truncate">{currentTrack?.title || 'Unknown Title'}</span>
                <ChevronRight className="h-5 w-5 text-[#AAAAAA] group-hover:text-white flex-shrink-0" />
              </h1>
              <p className="text-sm font-medium text-[#AAAAAA] truncate mt-0.5">
                {currentTrack?.artist || 'Unknown Artist'}
              </p>
            </div>
          </div>
        </div>

        {/* 3. QUICK ACTION PILL BAR (Directly below Title/Artist) */}
        {/* [ Like/Dislike | Lyrics | Save | Share ] */}
        <div className="flex items-center gap-2 overflow-x-auto py-1 mb-4 scrollbar-none">
          {/* Combined Like & Dislike Pill */}
          <div className="flex items-center bg-[#212121] border border-white/10 rounded-full px-1.5 py-1 shadow-sm">
            <button
              onClick={() => onToggleLike && currentTrack && onToggleLike(currentTrack)}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full transition-colors ${
                isLiked ? 'text-[#FF0000]' : 'text-white/90 hover:text-white'
              }`}
            >
              <ThumbsUp className={`h-4 w-4 ${isLiked ? 'fill-[#FF0000]' : ''}`} />
              <span>{isLiked ? '14K' : '13K'}</span>
            </button>
            <div className="h-3.5 w-[1px] bg-white/15 mx-0.5" />
            <button
              onClick={() => {
                setIsDisliked(!isDisliked);
                showToast(isDisliked ? 'Removed dislike' : 'Got it, we will tune recommendations');
              }}
              className={`p-1.5 text-xs font-semibold rounded-full transition-colors ${
                isDisliked ? 'text-white/40' : 'text-white/90 hover:text-white'
              }`}
            >
              <ThumbsDown className={`h-4 w-4 ${isDisliked ? 'fill-white/40' : ''}`} />
            </button>
          </div>

          {/* Lyrics Pill */}
          <button
            onClick={() => setShowLyricsOverlay(!showLyricsOverlay)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-all whitespace-nowrap ${
              showLyricsOverlay
                ? 'bg-white text-black border-white font-bold'
                : 'bg-[#212121] text-white/90 border-white/10 hover:bg-[#2B2B2B]'
            }`}
          >
            <Quote className="h-3.5 w-3.5 rotate-180" />
            <span>Lyrics</span>
          </button>

          {/* Save to Playlist Pill */}
          <button
            onClick={handleSaveMix}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#212121] text-white/90 border border-white/10 hover:bg-[#2B2B2B] transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Save</span>
          </button>

          {/* Share Pill */}
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#212121] text-white/90 border border-white/10 hover:bg-[#2B2B2B] transition-colors whitespace-nowrap"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share</span>
          </button>
        </div>

        {/* 4. SCRUBBING & DURATION SEEKBAR */}
        <div className="space-y-1 mb-2">
          <div className="relative group flex items-center">
            <input
              type="range"
              min="0"
              max="100"
              value={progressPercent || 0}
              onChange={handleSeekChange}
              className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#FF0000] focus:outline-none"
            />
          </div>

          <div className="flex justify-between text-[11px] font-mono text-[#AAAAAA]">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* 5. MAIN CONTROLS ROW */}
        {/* [ Shuffle | Previous | Large Play/Pause | Next | Repeat ] */}
        <div className="flex items-center justify-between px-2 mb-4">
          {/* Shuffle Toggle */}
          <button
            onClick={onToggleShuffle}
            className={`p-2 rounded-full transition-colors ${
              isShuffle ? 'text-[#FF0000]' : 'text-white/70 hover:text-white'
            }`}
            title="Shuffle"
          >
            <Shuffle className="h-5 w-5" />
          </button>

          {/* Previous Button */}
          <button
            onClick={onPrevious}
            className="p-3 text-white hover:scale-110 active:scale-95 transition-transform"
            title="Previous"
          >
            <SkipBack className="h-7 w-7 fill-white" />
          </button>

          {/* Large Circular Play / Pause Button (Exact White Circle Replica) */}
          <button
            onClick={onPlayPause}
            className="h-16 w-16 rounded-full bg-white text-black flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-transform font-bold"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="h-7 w-7 fill-black" />
            ) : (
              <Play className="h-7 w-7 fill-black ml-1" />
            )}
          </button>

          {/* Next Button */}
          <button
            onClick={onNext}
            className="p-3 text-white hover:scale-110 active:scale-95 transition-transform"
            title="Next"
          >
            <SkipForward className="h-7 w-7 fill-white" />
          </button>

          {/* Repeat Toggle */}
          <button
            onClick={onToggleRepeat}
            className={`p-2 rounded-full transition-colors ${
              isRepeat ? 'text-[#FF0000]' : 'text-white/70 hover:text-white'
            }`}
            title="Repeat"
          >
            <Repeat className="h-5 w-5" />
          </button>
        </div>

        {/* 6. BOTTOM SHEET / "UP NEXT" DRAWER PEEK TRIGGER */}
        <div
          onClick={() => setIsDrawerOpen(true)}
          className="cursor-pointer pt-2 pb-3 text-center group border-t border-white/5"
        >
          {/* Drag Handle Bar */}
          <div className="w-10 h-1 bg-white/30 rounded-full mx-auto mb-2 group-hover:bg-white/60 transition-colors" />
          <div className="flex items-center justify-center gap-1.5 text-xs text-[#AAAAAA]">
            <span>Playing from</span>
            <span className="font-semibold text-white group-hover:text-[#FF0000] transition-colors">
              {mixName}
            </span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 7. LYRICS POPUP OVERLAY (Triggered by Lyrics Pill) */}
      {/* ======================================================== */}
      {showLyricsOverlay && (
        <div className="absolute inset-0 z-30 bg-[#0F0F0F]/95 backdrop-blur-xl flex flex-col p-6 animate-in slide-in-from-bottom duration-300">
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Quote className="h-5 w-5 text-[#FF0000] rotate-180" />
                Lyrics
              </h3>
              <p className="text-xs text-[#AAAAAA]">
                {currentTrack?.title} &bull; {currentTrack?.artist}
              </p>
            </div>
            <button
              onClick={() => setShowLyricsOverlay(false)}
              className="p-2 text-white/80 hover:text-white rounded-full bg-white/10"
            >
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-6 space-y-4 text-center font-sans">
            {loadingLyrics ? (
              <div className="py-20 text-sm text-[#AAAAAA] flex flex-col items-center gap-3">
                <Disc3 className="h-8 w-8 text-[#FF0000] animate-spin" />
                <span>Loading synced lyrics...</span>
              </div>
            ) : lyrics?.lines && lyrics.lines.length > 0 ? (
              lyrics.lines.map((line, idx) => {
                const isActive =
                  currentTime >= line.startTime &&
                  (!lyrics.lines[idx + 1] || currentTime < lyrics.lines[idx + 1].startTime);
                return (
                  <p
                    key={idx}
                    className={`text-lg sm:text-xl font-bold transition-all duration-300 ${
                      isActive
                        ? 'text-white scale-105 font-extrabold'
                        : 'text-white/40 hover:text-white/70'
                    }`}
                  >
                    {line.text}
                  </p>
                );
              })
            ) : lyrics?.plainText ? (
              <p className="text-base text-white/80 whitespace-pre-line leading-relaxed">
                {lyrics.plainText}
              </p>
            ) : (
              <div className="py-20 text-sm text-[#AAAAAA]">
                <p>Lyrics are currently not available for this track.</p>
                <p className="text-xs text-[#777777] mt-1">Enjoy the live instrumental stream.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 8. SLIDING UP-NEXT DRAWER (BOTTOM SHEET) */}
      {/* ======================================================== */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 bg-[#161616] border-t border-white/10 rounded-t-3xl shadow-2xl flex flex-col transition-transform duration-300 ease-out max-w-lg mx-auto ${
          isDrawerOpen ? 'translate-y-0 h-[82vh]' : 'translate-y-full pointer-events-none'
        }`}
      >
        {/* Drawer Drag Pill & Header */}
        <div
          onClick={() => setIsDrawerOpen(false)}
          className="pt-3 pb-2 px-6 cursor-pointer border-b border-white/5"
        >
          {/* Drag Handle Bar */}
          <div className="w-10 h-1.5 bg-white/30 rounded-full mx-auto mb-3" />

          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-[#AAAAAA] font-semibold">
                Playing from
              </span>
              <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                {mixName}
              </h3>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleSaveMix();
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/10 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Save</span>
            </button>
          </div>
        </div>

        {/* Clean Text-Only Queue Mood Filter Sub-Chips */}
        {/* [ All | Familiar | Popular | Discover | Deep cuts ] */}
        <div className="flex items-center gap-2 px-5 py-2.5 overflow-x-auto scrollbar-none border-b border-white/5">
          {[
            { id: 'all', label: 'All' },
            { id: 'familiar', label: 'Familiar' },
            { id: 'popular', label: 'Popular' },
            { id: 'discover', label: 'Discover' },
            { id: 'deep_cuts', label: 'Deep cuts' },
          ].map((chip) => {
            const isSelected = queueFilter === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => setQueueFilter(chip.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-white text-black font-bold shadow'
                    : 'bg-[#242424] text-[#AAAAAA] hover:bg-[#2F2F2F] hover:text-white border border-white/5'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Up Next List Content */}
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1.5 scrollbar-thin">
          {filteredQueue.length === 0 ? (
            <div className="py-16 text-center text-[#AAAAAA] space-y-2">
              <Disc3 className="h-8 w-8 mx-auto text-[#FF0000] animate-spin" />
              <p className="text-sm font-semibold">Generating dynamic YouTube Music queue...</p>
              <p className="text-xs text-[#777777]">Infinite radio autoplay is active.</p>
            </div>
          ) : (
            filteredQueue.map((track, idx) => (
              <div
                key={track?.videoId || track?.id || idx}
                onClick={() => {
                  onPlayFromQueue(track, idx);
                }}
                className="group flex items-center justify-between p-2 rounded-xl bg-[#1C1C1C] hover:bg-[#262626] cursor-pointer transition-all border border-white/5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-12 w-12 rounded-lg overflow-hidden flex-shrink-0 bg-[#252525]">
                    <img
                      src={
                        track?.thumbnail ||
                        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80'
                      }
                      alt={track?.title || 'Track'}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Play className="h-4 w-4 fill-white ml-0.5" />
                    </div>
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white group-hover:text-[#FF1744] truncate transition-colors">
                      {track?.title || 'Song'}
                    </p>
                    <p className="text-xs text-[#AAAAAA] truncate">
                      {track?.artist || 'Artist'} &bull; {track?.durationFormatted || '3:45'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-[#666666] group-hover:text-[#AAAAAA] flex-shrink-0 pl-2">
                  <Menu className="h-4 w-4 cursor-grab" />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Close Drawer Button / Pull Down Indicator */}
        <div className="p-3 bg-[#161616] border-t border-white/5 text-center">
          <button
            onClick={() => setIsDrawerOpen(false)}
            className="text-xs text-[#AAAAAA] hover:text-white font-semibold flex items-center justify-center gap-1 mx-auto"
          >
            <ChevronDown className="h-4 w-4" />
            <span>Collapse queue</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-white text-black px-4 py-2 rounded-full text-xs font-bold shadow-2xl flex items-center gap-2 animate-in fade-in duration-200">
          <Check className="h-4 w-4 text-green-600" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default SoundoraNowPlaying;
