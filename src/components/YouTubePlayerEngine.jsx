import React, { useEffect, useRef } from 'react';

// Global YouTube IFrame Player wrapper for 100% reliable background playback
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

  // Global unhandled rejection listener for iframe postMessage & promises
  useEffect(() => {
    const handleRejection = (e) => {
      e.preventDefault();
    };
    window.addEventListener('unhandledrejection', handleRejection);
    return () => {
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, []);

  // Load YouTube IFrame API script once
  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);
    }
  }, []);

  // Initialize or update YouTube Player
  useEffect(() => {
    let isCancelled = false;

    const initPlayer = () => {
      if (!window.YT || !window.YT.Player || !iframeContainerRef.current) {
        return;
      }

      if (playerRef.current) {
        try {
          if (videoId) {
            playerRef.current.loadVideoById({
              videoId,
              startSeconds: 0,
            });
            if (isPlaying) {
              playerRef.current.playVideo();
            } else {
              playerRef.current.pauseVideo();
            }
          }
        } catch (e) {
          // silently handle load errors
        }
        return;
      }

      try {
        playerRef.current = new window.YT.Player(iframeContainerRef.current, {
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
            origin: window.location.origin,
            enablejsapi: 1,
          },
          events: {
            onReady: (event) => {
              if (isCancelled) return;
              isReadyRef.current = true;
              try {
                event.target.setVolume(Math.round(volume * 100));
                if (videoId) {
                  event.target.loadVideoById({
                    videoId,
                    startSeconds: 0,
                  });
                  if (isPlaying) {
                    event.target.playVideo();
                  }
                }
              } catch (err) {
                // silently handle ready load
              }
            },
            onStateChange: (event) => {
              if (isCancelled) return;
              // YT.PlayerState: -1 (unstarted), 0 (ended), 1 (playing), 2 (paused), 3 (buffering), 5 (video cued)
              if (event.data === 0) {
                if (onEnded) onEnded();
              }
              if (event.data === 1) {
                try {
                  const dur = playerRef.current?.getDuration();
                  if (dur && onDuration) onDuration(dur);
                } catch (e) {
                  // ignore
                }
              }
              if (onStateChange) onStateChange(event.data);
            },
            onError: (event) => {
              const errorCode = event.data;
              // 150 / 101: Video does not allow embedded playback
              // 100: Video not found or removed
              // 2: Invalid videoId
              // 5: HTML5 player error
              if (onError) {
                onError(errorCode);
              } else if (errorCode === 150 || errorCode === 101 || errorCode === 100 || errorCode === 2 || errorCode === 5) {
                if (onEnded) onEnded();
              }
            },
          },
        });
      } catch (err) {
        // silently handle construction error
      }
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = () => {
        if (!isCancelled) initPlayer();
      };
      // Fallback poll in case onYouTubeIframeAPIReady was already fired
      const pollTimer = setInterval(() => {
        if (window.YT && window.YT.Player) {
          clearInterval(pollTimer);
          if (!isCancelled) initPlayer();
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

  // Handle Play/Pause state
  useEffect(() => {
    if (!playerRef.current || !isReadyRef.current) return;
    try {
      if (isPlaying) {
        playerRef.current.playVideo();
      } else {
        playerRef.current.pauseVideo();
      }
    } catch (e) {
      // ignore
    }
  }, [isPlaying]);

  // Handle Volume
  useEffect(() => {
    if (!playerRef.current || !isReadyRef.current) return;
    try {
      playerRef.current.setVolume(Math.round(volume * 100));
    } catch (e) {
      // ignore
    }
  }, [volume]);

  // Handle Seek commands
  useEffect(() => {
    if (seekCommand && playerRef.current && isReadyRef.current) {
      try {
        playerRef.current.seekTo(seekCommand.time, true);
      } catch (e) {
        // ignore
      }
    }
  }, [seekCommand]);

  // Track progress polling (every 250ms for smooth scrub bars)
  useEffect(() => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }

    if (isPlaying) {
      progressIntervalRef.current = setInterval(() => {
        if (playerRef.current && isReadyRef.current) {
          try {
            const current = playerRef.current.getCurrentTime();
            const total = playerRef.current.getDuration();
            if (typeof current === 'number' && onProgress) {
              onProgress(current);
            }
            if (typeof total === 'number' && total > 0 && onDuration) {
              onDuration(total);
            }
          } catch (e) {
            // ignore periodic polling errors during track load
          }
        }
      }, 250);
    }

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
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
