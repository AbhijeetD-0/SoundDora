import React from 'react';
import { Play, Pause, Trash2, ListMusic, Sparkles, Disc3, Radio } from 'lucide-react';

export const UpNextQueue = ({
  currentTrack,
  queue = [],
  isPlaying,
  onPlayTrack,
  onRemoveFromQueue,
  onClearQueue,
  isAutoplayEnabled = true,
  onToggleAutoplay,
  moodLock = 'all',
}) => {
  const safeQueue = Array.isArray(queue) ? queue : [];

  return (
    <div className="flex flex-col h-full space-y-4 text-white">
      {/* Queue Header & Status */}
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <ListMusic className="h-5 w-5 text-[#FF0000]" />
          <div>
            <h3 className="text-sm font-bold tracking-tight">Up Next</h3>
            <p className="text-[11px] text-[#AAAAAA]">
              {safeQueue.length} track{safeQueue.length !== 1 ? 's' : ''} in queue &bull; Dynamic Radio
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Autoplay Toggle */}
          <button
            onClick={onToggleAutoplay}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors border ${
              isAutoplayEnabled
                ? 'bg-[#FF0000]/15 text-[#FF1744] border-[#FF0000]/30'
                : 'bg-white/5 text-[#AAAAAA] border-white/10'
            }`}
            title="Autoplay similar YouTube Music tracks"
          >
            <Sparkles className="h-3 w-3" />
            <span>Autoplay {isAutoplayEnabled ? 'ON' : 'OFF'}</span>
          </button>

          {safeQueue.length > 0 && (
            <button
              onClick={onClearQueue}
              className="text-[#AAAAAA] hover:text-[#FF1744] p-1.5 rounded-lg hover:bg-white/5 transition-colors"
              title="Clear upcoming queue"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Currently Playing Card */}
      {currentTrack && (
        <div className="bg-[#1F1F1F] p-3 rounded-xl border border-[#FF0000]/20 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative h-12 w-12 rounded-lg overflow-hidden flex-shrink-0 bg-black">
              <img
                src={
                  currentTrack?.thumbnail ||
                  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80'
                }
                alt={currentTrack?.title || 'Current Track'}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <span className="h-2 w-2 rounded-full bg-[#FF0000] animate-ping" />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-[#FF0000] text-white">
                  Now Playing
                </span>
                {moodLock && moodLock !== 'all' && (
                  <span className="text-[9px] uppercase font-semibold text-[#83B3B3] flex items-center gap-0.5">
                    <Radio className="h-2.5 w-2.5 text-[#FF1744]" />
                    {moodLock} radio
                  </span>
                )}
              </div>
              <p className="text-xs font-bold text-white truncate mt-0.5">
                {currentTrack?.title || 'Unknown Title'}
              </p>
              <p className="text-[11px] text-[#AAAAAA] truncate">
                {currentTrack?.artist || 'Unknown Artist'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[#AAAAAA] text-xs font-mono">
            <span>{currentTrack?.durationFormatted || '3:30'}</span>
          </div>
        </div>
      )}

      {/* Queue Items List */}
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-[380px] scrollbar-thin">
        {safeQueue.length === 0 ? (
          <div className="py-12 text-center text-[#AAAAAA] space-y-2">
            <Disc3 className="h-8 w-8 mx-auto text-[#AAAAAA] animate-spin-slow opacity-60" />
            <p className="text-xs">No upcoming tracks in queue.</p>
            <p className="text-[11px] text-[#777777]">
              Continuous playback engine will automatically queue related tracks.
            </p>
          </div>
        ) : (
          safeQueue.map((track, idx) => (
            <div
              key={track?.videoId || track?.id || idx}
              onClick={() => onPlayTrack && onPlayTrack(track, idx)}
              className="group flex items-center justify-between p-2 rounded-xl bg-[#161616] hover:bg-[#222222] border border-white/5 cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs font-mono text-[#777777] w-4 text-center">
                  {idx + 1}
                </span>
                <div className="relative h-11 w-11 rounded-lg overflow-hidden flex-shrink-0 bg-[#242424]">
                  <img
                    src={
                      track?.thumbnail ||
                      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80'
                    }
                    alt={track?.title || 'Queued Track'}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Play className="h-4 w-4 fill-white text-white ml-0.5" />
                  </div>
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white group-hover:text-[#FF1744] truncate transition-colors">
                    {track?.title || 'Song'}
                  </p>
                  <p className="text-[11px] text-[#AAAAAA] truncate">
                    {track?.artist || 'Artist'}
                  </p>
                </div>
              </div>

              <div
                className="flex items-center gap-2 flex-shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="text-[11px] text-[#777777] font-mono hidden sm:inline">
                  {track?.durationFormatted || '3:30'}
                </span>
                {onRemoveFromQueue && (
                  <button
                    onClick={() => onRemoveFromQueue(idx)}
                    className="p-1.5 text-[#666666] hover:text-[#FF1744] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove from queue"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UpNextQueue;
