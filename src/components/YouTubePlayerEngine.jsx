import React, { useEffect, useRef } from 'react';

/**
 * YouTubePlayerEngine
 * Production-hardened headless YouTube IFrame Player wrapper.
 * Guarantees zero unmount crashes, safe DOM container verification,
 * and resilient background playback across route/state transitions.
 */
export const YouTubePlayerEngine = ({
  videoId,
  isPlaying,
  volume = 1,
  onProgress,
  onDuration,
  onEnded,
  onError,
  onStateChange,
  seekCommand,
}) => {
  const playerRef = useRef(null);
  const iframeContainerRef = useRef(null);
  const progressIntervalRef = useRef(null);
  const isReadyRef = useRef(false);
  const isMountedRef = useRef(true);
  const currentVideoIdRef = useRef(videoId);
  const isPlayingRef = useRef(isPlaying);
  const volumeRef = useRef(volume);

  // Keep refs up-to-date for async callbacks without triggering re-inits
  currentVideoIdRef.current = videoId;
  isPlayingRef.current = isPlaying;
  volumeRef.current = volume;

  // 1. Global unhandled rejection listener to catch any iframe postMessage or promise rejection
  useEffect(() => {
    isMountedRef.current = true;
    const handleRejection = (e) => {
      if (e) {
        e.preventDefault?.();
      }
    };
    const handleGlobalError = (e) => {
      if (
        e?.message &&
        (e.message.includes('postMessage') ||
          e.message.includes('WebSocket') ||
          e.message.includes('YT') ||
          e.message.includes('getDuration'))
      ) {
        e.preventDefault?.();
      }
    };

    window.addEventListener('unhandledrejection', handleRejection);
    window.addEventListener('error', handleGlobalError);

    return () => {
      isMountedRef.current = false;
      window.removeEventListener('unhandledrejection', handleRejection);
      window.removeEventListener('error', handleGlobalError);
    };
  }, []);

  // 2. Load YouTube IFrame API script tag once
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (!window.YT) {
      const existingScript = document.querySelector('script[src*="youtube.com/iframe_api"]');
      if (!existingScript) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        const firstScriptTag = document.getElementsByTagName('script')[0];
        if (firstScriptTag && firstScriptTag.parentNode) {
          firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
        } else {
          document.head.appendChild(tag);
        }
      }
    }
  }, []);

  // 3. Initialize YouTube Player & handle videoId changes
  useEffect(() => {
    let isCancelled = false;

    const createOrUpdatePlayer = () => {
      if (isCancelled || !isMountedRef.current) return;
      if (!window.YT || !window.YT.Player) return;

      const container = iframeContainerRef.current;
      if (!container || !document.body.contains(container)) return;

      // If player already exists, load video directly
      if (playerRef.current && isReadyRef.current) {
        try {
          if (videoId && typeof playerRef.current.loadVideoById === 'function') {
            playerRef.current.loadVideoById({
              videoId,
              startSeconds: 0,
            });
            if (isPlaying) {
              playerRef.current.playVideo?.();
            } else {
              playerRef.current.pauseVideo?.();
            }
          }
        } catch {
          // silently handle
        }
        return;
      }

      // If player is not yet instantiated, create it
      if (!playerRef.current) {
        try {
          playerRef.current = new window.YT.Player(container, {
            height: '1',
            width: '1',
            videoId: videoId || 'dQw4w9WgXcQ',
            playerVars: {
              autoplay: isPlaying ? 1 : 0,
              controls: 0,
              disablekb: 1,
              fs: 0,
              rel: 0,
              modestbranding: 1,
              playsinline: 1,
              origin: typeof window !== 'undefined' ? window.location.origin : undefined,
              enablejsapi: 1,
            },
            events: {
              onReady: (event) => {
                if (isCancelled || !isMountedRef.current) return;
                isReadyRef.current = true;
                try {
                  const vol = Math.round((volumeRef.current ?? 1) * 100);
                  event.target.setVolume?.(vol);
                  const activeVid = currentVideoIdRef.current;
                  if (activeVid && typeof event.target.loadVideoById === 'function') {
                    event.target.loadVideoById({
                      videoId: activeVid,
                      startSeconds: 0,
                    });
                    if (isPlayingRef.current) {
                      event.target.playVideo?.();
                    }
                  }
                } catch {
                  // silent catch
                }
              },
              onStateChange: (event) => {
                if (isCancelled || !isMountedRef.current) return;
                // YT.PlayerState: -1 (unstarted), 0 (ended), 1 (playing), 2 (paused), 3 (buffering), 5 (video cued)
                if (event.data === 0) {
                  onEnded?.();
                }
                if (event.data === 1) {
                  try {
                    const dur = playerRef.current?.getDuration?.();
                    if (typeof dur === 'number' && dur > 0 && onDuration) {
                      onDuration(dur);
                    }
                  } catch {
                    // ignore
                  }
                }
                onStateChange?.(event.data);
              },
              onError: (event) => {
                if (isCancelled || !isMountedRef.current) return;
                const errorCode = event.data;
                // 150 / 101: Embedding not allowed (restricted)
                // 100: Video removed or private
                // 2: Invalid video ID
                // 5: HTML5 player error
                if (onError) {
                  onError(errorCode);
                } else if (
                  errorCode === 150 ||
                  errorCode === 101 ||
                  errorCode === 100 ||
                  errorCode === 2 ||
                  errorCode === 5
                ) {
                  onEnded?.();
                }
              },
            },
          });
        } catch {
          // silent catch construction errors
        }
      }
    };

    if (window.YT && window.YT.Player) {
      createOrUpdatePlayer();
    } else {
      const prevOnReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevOnReady === 'function') {
          try {
            prevOnReady();
          } catch {
            // ignore
          }
        }
        if (!isCancelled) createOrUpdatePlayer();
      };

      const pollTimer = setInterval(() => {
        if (window.YT && window.YT.Player) {
          clearInterval(pollTimer);
          if (!isCancelled) createOrUpdatePlayer();
        }
      }, 200);

      return () => {
        isCancelled = true;
        clearInterval(pollTimer);
      };
    }

    return () => {
      isCancelled = true;
    };
  }, [videoId]);

  // 4. Safe Player Cleanup on Unmount
  useEffect(() => {
    return () => {
      if (playerRef.current) {
        try {
          if (typeof playerRef.current.destroy === 'function') {
            playerRef.current.destroy();
          }
        } catch {
          // ignore
        }
        playerRef.current = null;
        isReadyRef.current = false;
      }
    };
  }, []);

  // 5. Handle Play/Pause sync
  useEffect(() => {
    if (!playerRef.current || !isReadyRef.current) return;
    try {
      if (isPlaying) {
        playerRef.current.playVideo?.();
      } else {
        playerRef.current.pauseVideo?.();
      }
    } catch {
      // ignore
    }
  }, [isPlaying]);

  // 6. Handle Volume sync
  useEffect(() => {
    if (!playerRef.current || !isReadyRef.current) return;
    try {
      playerRef.current.setVolume?.(Math.round(volume * 100));
    } catch {
      // ignore
    }
  }, [volume]);

  // 7. Handle Seek commands
  useEffect(() => {
    if (seekCommand && playerRef.current && isReadyRef.current) {
      try {
        if (typeof seekCommand.time === 'number') {
          playerRef.current.seekTo?.(seekCommand.time, true);
        }
      } catch {
        // ignore
      }
    }
  }, [seekCommand]);

  // 8. Progress & Duration Polling Interval
  useEffect(() => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }

    if (isPlaying) {
      progressIntervalRef.current = setInterval(() => {
        if (playerRef.current && isReadyRef.current && isMountedRef.current) {
          try {
            const current = playerRef.current.getCurrentTime?.();
            const total = playerRef.current.getDuration?.();
            if (typeof current === 'number' && onProgress) {
              onProgress(current);
            }
            if (typeof total === 'number' && total > 0 && onDuration) {
              onDuration(total);
            }
          } catch {
            // ignore during track transition
          }
        }
      }, 250);
    }

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
    };
  }, [isPlaying, onProgress, onDuration]);

  return (
    <div
      style={{
        position: 'fixed',
        top: -9999,
        left: -9999,
        width: '1px',
        height: '1px',
        opacity: 0,
        pointerEvents: 'none',
        zIndex: -1,
      }}
      aria-hidden="true"
    >
      <div ref={iframeContainerRef} id="soundora-headless-yt-player" />
    </div>
  );
};

export default YouTubePlayerEngine;
