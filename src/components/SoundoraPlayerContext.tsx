import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Track, MoodCategory, RepeatMode, LyricsData } from '../types';
import { api } from '../services/api';
import { offlineStorage } from '../services/offlineStorage';
import { audioEngine } from '../services/audioEngine';

interface SoundoraContextType {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  queue: Track[];
  history: Track[];
  moodLockEnabled: boolean;
  currentMood: MoodCategory;
  repeatMode: RepeatMode;
  isShuffle: boolean;
  isFullscreenPlayerOpen: boolean;
  isEqualizerOpen: boolean;
  isCapacitorModalOpen: boolean;
  lyrics: LyricsData | null;
  lyricsLoading: boolean;
  likedTrackIds: Set<string>;
  downloadedTrackIds: Set<string>;
  downloadProgress: { [id: string]: number };
  activeTab: 'home' | 'explore' | 'search' | 'library';
  
  // Actions
  playTrack: (track: Track, newQueue?: Track[]) => Promise<void>;
  togglePlayPause: () => void;
  seekTo: (time: number) => void;
  setVolume: (val: number) => void;
  nextTrack: () => void;
  previousTrack: () => void;
  toggleMoodLock: () => void;
  setMood: (mood: MoodCategory) => void;
  toggleRepeat: () => void;
  toggleShuffle: () => void;
  toggleLike: (track: Track) => void;
  downloadTrack: (track: Track) => Promise<void>;
  deleteDownloadedTrack: (trackId: string) => Promise<void>;
  setIsFullscreenPlayerOpen: (open: boolean) => void;
  setIsEqualizerOpen: (open: boolean) => void;
  setIsCapacitorModalOpen: (open: boolean) => void;
  setActiveTab: (tab: 'home' | 'explore' | 'search' | 'library') => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
}

const SoundoraContext = createContext<SoundoraContextType | null>(null);

export const SoundoraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.85);
  const [queue, setQueue] = useState<Track[]>([]);
  const [history, setHistory] = useState<Track[]>([]);
  const [moodLockEnabled, setMoodLockEnabled] = useState(true);
  const [currentMood, setCurrentMood] = useState<MoodCategory>('all');
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [isShuffle, setIsShuffle] = useState(false);
  const [isFullscreenPlayerOpen, setIsFullscreenPlayerOpen] = useState(false);
  const [isEqualizerOpen, setIsEqualizerOpen] = useState(false);
  const [isCapacitorModalOpen, setIsCapacitorModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'explore' | 'search' | 'library'>('home');
  
  const [lyrics, setLyrics] = useState<LyricsData | null>(null);
  const [lyricsLoading, setLyricsLoading] = useState(false);

  const [likedTrackIds, setLikedTrackIds] = useState<Set<string>>(new Set(['sad_1', 'chill_2', 'workout_1']));
  const [downloadedTrackIds, setDownloadedTrackIds] = useState<Set<string>>(new Set());
  const [downloadProgress, setDownloadProgress] = useState<{ [id: string]: number }>({});

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadAudioRef = useRef<HTMLAudioElement | null>(null);

  // Load offline downloaded tracks on start
  useEffect(() => {
    async function loadOfflineTracks() {
      try {
        const offlineTracks = await offlineStorage.getAllOfflineTracks();
        const ids = new Set(offlineTracks.map((t) => t.id));
        setDownloadedTrackIds(ids);
      } catch (err) {
        console.warn('Failed to load offline tracks:', err);
      }
    }
    loadOfflineTracks();
  }, []);

  // Preload next track for gapless playback
  useEffect(() => {
    if (queue.length > 0 && isPlaying) {
      const nextSong = queue[0];
      if (nextSong && nextSong.audioUrl) {
        if (!preloadAudioRef.current) {
          preloadAudioRef.current = new Audio();
        }
        preloadAudioRef.current.src = nextSong.audioUrl;
        preloadAudioRef.current.preload = 'auto';
      }
    }
  }, [queue, isPlaying]);

  // Set Media Session metadata for lockscreen & notification controls
  useEffect(() => {
    if ('mediaSession' in navigator && currentTrack) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: currentTrack.album || 'Soundora',
        artwork: [
          { src: currentTrack.thumbnail, sizes: '96x96', type: 'image/jpeg' },
          { src: currentTrack.thumbnailLarge || currentTrack.thumbnail, sizes: '512x512', type: 'image/jpeg' },
        ],
      });

      navigator.mediaSession.setActionHandler('play', () => {
        if (audioRef.current) {
          audioRef.current.play().catch(console.warn);
          setIsPlaying(true);
        }
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        if (audioRef.current) {
          audioRef.current.pause();
          setIsPlaying(false);
        }
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => previousTrack());
      navigator.mediaSession.setActionHandler('nexttrack', () => nextTrack());
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (details.seekTime !== undefined && audioRef.current) {
          audioRef.current.currentTime = details.seekTime;
          setCurrentTime(details.seekTime);
        }
      });
    }
  }, [currentTrack]);

  // Load lyrics and radio when current track changes
  useEffect(() => {
    if (!currentTrack) return;

    let isMounted = true;
    setLyricsLoading(true);

    // Fetch synced/plain lyrics
    api.getLyrics(currentTrack.videoId || currentTrack.id, currentTrack.title, currentTrack.artist)
      .then((data) => {
        if (isMounted) {
          setLyrics(data);
          setLyricsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLyricsLoading(false);
      });

    // Auto generate mood-locked radio queue if queue is low
    if (queue.length <= 1) {
      api.getRadioQueue(currentTrack.videoId || currentTrack.id, moodLockEnabled, currentTrack.mood)
        .then((radio) => {
          if (isMounted && radio.queue && radio.queue.length > 0) {
            setQueue(radio.queue);
          }
        })
        .catch(console.warn);
    }

    return () => {
      isMounted = false;
    };
  }, [currentTrack?.id, moodLockEnabled]);

  const playTrack = useCallback(async (track: Track, newQueue?: Track[]) => {
    try {
      await audioEngine.resumeContext();

      // Check if offline version exists
      let streamUrl = track.audioUrl || track.streamUrl;
      const isOffline = await offlineStorage.isTrackOffline(track.id);
      if (isOffline) {
        const offlineBlobUrl = await offlineStorage.getOfflineAudioBlobUrl(track.id);
        if (offlineBlobUrl) {
          streamUrl = offlineBlobUrl;
        }
      }

      if (!streamUrl) {
        const streamData = await api.getStreamUrl(track.videoId || track.id);
        streamUrl = streamData.streamUrl;
      }

      const playableTrack: Track = {
        ...track,
        audioUrl: streamUrl,
        isOffline,
      };

      if (currentTrack) {
        setHistory((prev) => [currentTrack, ...prev.slice(0, 30)]);
      }

      setCurrentTrack(playableTrack);
      if (newQueue) {
        setQueue(newQueue.filter((t) => t.id !== track.id));
      }

      if (audioRef.current) {
        audioRef.current.src = streamUrl;
        audioRef.current.load();
        audioEngine.init(audioRef.current);
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => setIsPlaying(true))
            .catch((err) => {
              console.warn('Playback autoplay policy prevented direct play:', err);
              setIsPlaying(false);
            });
        }
      }
    } catch (err) {
      console.error('Play track failed:', err);
    }
  }, [currentTrack]);

  const togglePlayPause = useCallback(async () => {
    if (!audioRef.current) return;
    await audioEngine.resumeContext();

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioEngine.init(audioRef.current);
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.warn('Play error:', err));
    }
  }, [isPlaying]);

  const seekTo = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const setVolume = useCallback((val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    setVolumeState(clamped);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, []);

  const nextTrack = useCallback(() => {
    if (repeatMode === 'one' && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(console.warn);
      setIsPlaying(true);
      return;
    }

    if (queue.length > 0) {
      let nextIndex = 0;
      if (isShuffle && queue.length > 1) {
        nextIndex = Math.floor(Math.random() * queue.length);
      }
      const nextSong = queue[nextIndex];
      const remainingQueue = queue.filter((_, idx) => idx !== nextIndex);
      playTrack(nextSong, remainingQueue);
    } else if (currentTrack) {
      // Re-fetch radio
      api.getRadioQueue(currentTrack.videoId || currentTrack.id, moodLockEnabled, currentTrack.mood)
        .then((radio) => {
          if (radio.queue.length > 0) {
            playTrack(radio.queue[0], radio.queue.slice(1));
          }
        })
        .catch(console.warn);
    }
  }, [queue, isShuffle, repeatMode, currentTrack, moodLockEnabled, playTrack]);

  const previousTrack = useCallback(() => {
    if (currentTime > 4 && audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    if (history.length > 0) {
      const prev = history[0];
      const newHistory = history.slice(1);
      setHistory(newHistory);
      if (currentTrack) {
        setQueue((q) => [currentTrack, ...q]);
      }
      playTrack(prev);
    } else if (audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
    }
  }, [currentTime, history, currentTrack, playTrack]);

  const toggleMoodLock = useCallback(() => {
    setMoodLockEnabled((prev) => {
      const nextVal = !prev;
      // Refresh queue with new mood lock setting
      if (currentTrack) {
        api.getRadioQueue(currentTrack.videoId || currentTrack.id, nextVal, currentTrack.mood)
          .then((radio) => {
            if (radio.queue) setQueue(radio.queue);
          })
          .catch(console.warn);
      }
      return nextVal;
    });
  }, [currentTrack]);

  const setMood = useCallback((mood: MoodCategory) => {
    setCurrentMood(mood);
    if (currentTrack) {
      api.getRadioQueue(currentTrack.videoId || currentTrack.id, moodLockEnabled, mood)
        .then((radio) => {
          if (radio.queue) setQueue(radio.queue);
        })
        .catch(console.warn);
    }
  }, [currentTrack, moodLockEnabled]);

  const toggleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, []);

  const toggleShuffle = useCallback(() => {
    setIsShuffle((prev) => !prev);
  }, []);

  const toggleLike = useCallback((track: Track) => {
    setLikedTrackIds((prev) => {
      const next = new Set(prev);
      if (next.has(track.id)) {
        next.delete(track.id);
      } else {
        next.add(track.id);
      }
      return next;
    });
  }, []);

  const downloadTrack = useCallback(async (track: Track) => {
    try {
      setDownloadProgress((prev) => ({ ...prev, [track.id]: 10 }));
      
      let streamUrl = track.audioUrl || track.streamUrl;
      if (!streamUrl) {
        const streamData = await api.getStreamUrl(track.videoId || track.id);
        streamUrl = streamData.streamUrl;
      }

      setDownloadProgress((prev) => ({ ...prev, [track.id]: 40 }));

      const res = await fetch(streamUrl);
      if (!res.ok) throw new Error('Download stream fetch failed');
      
      setDownloadProgress((prev) => ({ ...prev, [track.id]: 75 }));
      const blob = await res.blob();

      await offlineStorage.saveTrackForOffline(track, blob);

      setDownloadedTrackIds((prev) => new Set([...prev, track.id]));
      setDownloadProgress((prev) => {
        const next = { ...prev };
        delete next[track.id];
        return next;
      });
    } catch (err) {
      console.error('Download track failed:', err);
      setDownloadProgress((prev) => {
        const next = { ...prev };
        delete next[track.id];
        return next;
      });
    }
  }, []);

  const deleteDownloadedTrack = useCallback(async (trackId: string) => {
    try {
      await offlineStorage.removeOfflineTrack(trackId);
      setDownloadedTrackIds((prev) => {
        const next = new Set(prev);
        next.delete(trackId);
        return next;
      });
    } catch (err) {
      console.error('Failed to remove offline track:', err);
    }
  }, []);

  const addToQueue = useCallback((track: Track) => {
    setQueue((prev) => [...prev, track]);
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setQueue((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const clearQueue = useCallback(() => {
    setQueue([]);
  }, []);

  return (
    <SoundoraContext.Provider
      value={{
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        volume,
        queue,
        history,
        moodLockEnabled,
        currentMood,
        repeatMode,
        isShuffle,
        isFullscreenPlayerOpen,
        isEqualizerOpen,
        isCapacitorModalOpen,
        lyrics,
        lyricsLoading,
        likedTrackIds,
        downloadedTrackIds,
        downloadProgress,
        activeTab,
        playTrack,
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
        setIsFullscreenPlayerOpen,
        setIsEqualizerOpen,
        setIsCapacitorModalOpen,
        setActiveTab,
        addToQueue,
        removeFromQueue,
        clearQueue,
        audioRef,
      }}
    >
      {children}
      {/* Hidden Global Audio Element with CORS enabled for Equalizer */}
      <audio
        ref={audioRef}
        crossOrigin="anonymous"
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }}
        onDurationChange={() => {
          if (audioRef.current) {
            setDuration(audioRef.current.duration || 0);
          }
        }}
        onEnded={() => {
          nextTrack();
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
    </SoundoraContext.Provider>
  );
};

export const useSoundora = () => {
  const context = useContext(SoundoraContext);
  if (!context) {
    throw new Error('useSoundora must be used within a SoundoraProvider');
  }
  return context;
};
