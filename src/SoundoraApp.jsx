import React, { useState, useEffect, useRef } from 'react';
import { YouTubePlayerEngine } from './components/YouTubePlayerEngine';
import { SoundoraNowPlaying } from './components/SoundoraNowPlaying';
import { searchService } from './services/searchService';
import { getApiUrl } from './services/apiConfig';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Search,
  Home,
  Radio,
  Library,
  Flame,
  MoreVertical,
  Cast,
  Bell,
  Sparkles,
  Sliders,
  ChevronDown,
  Volume2,
  VolumeX,
  Heart,
  Repeat,
  Shuffle,
  Compass,
  Mic,
  MicOff,
  Music,
  Disc3,
  Layers,
  Check,
  Share2,
  ListMusic,
  AlignLeft,
} from 'lucide-react';

export const SoundoraApp = () => {
  // ----------------------------------------------------
  // NAVIGATION & TAB STATE
  // ----------------------------------------------------
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'samples' | 'search' | 'library'

  // Plain text mood filter chips with ZERO emojis: [ Podcasts | Sad | Romance | Relax | Feel good ]
  const moodChips = [
    { id: 'all', label: 'Podcasts' },
    { id: 'sad', label: 'Sad' },
    { id: 'romance', label: 'Romance' },
    { id: 'relax', label: 'Relax' },
    { id: 'feel_good', label: 'Feel good' },
  ];
  const [selectedMood, setSelectedMood] = useState('all');

  // ----------------------------------------------------
  // HOME SHELVES STATE
  // ----------------------------------------------------
  const [speedDialTracks, setSpeedDialTracks] = useState([]);
  const [quickPicks, setQuickPicks] = useState([]);
  const [trendingPlaylists, setTrendingPlaylists] = useState([]);
  const [similarTracks, setSimilarTracks] = useState([]);
  const [loading, setLoading] = useState(true);

  // ----------------------------------------------------
  // PLAYBACK & QUEUE STATE
  // ----------------------------------------------------
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);
  const [queue, setQueue] = useState([]);
  const [isAutoplayEnabled, setIsAutoplayEnabled] = useState(true);
  const [seekCommand, setSeekCommand] = useState(null);
  const [likedTrackIds, setLikedTrackIds] = useState(new Set());
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [isFullscreenPlayerOpen, setIsFullscreenPlayerOpen] = useState(false);

  // Lyrics state
  const [lyrics, setLyrics] = useState({ lines: [], isSynced: true, plainText: '' });
  const [loadingLyrics, setLoadingLyrics] = useState(false);

  // ----------------------------------------------------
  // SEARCH & VOICE RECOGNITION STATE
  // ----------------------------------------------------
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchFilter, setSearchFilter] = useState('all'); // 'all' | 'songs' | 'artists' | 'albums' | 'videos'
  const [isSearching, setIsSearching] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const recognitionRef = useRef(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 2500);
  };

  // ----------------------------------------------------
  // LOAD HOME FEED (INDIA & REGIONAL CURATION)
  // ----------------------------------------------------
  useEffect(() => {
    loadHomeFeed('all');
  }, []);

  const loadHomeFeed = async (mood) => {
    setLoading(true);
    try {
      let querySpeedDial = 'Top Bollywood Hindi Hits India 2025';
      let queryQuickPicks = 'Arijit Singh Romance Melodies Bengali Hindi';
      let queryTrending = 'Top Trending Indian Punjabi Pop Benga';
      let querySimilar = 'Pritam Shreya Ghoshal Hits';

      if (mood === 'sad') {
        querySpeedDial = 'Heartbreak Acoustic Sad Songs Bollywood';
        queryQuickPicks = 'Arijit Singh Sad Melodies Unplugged';
        queryTrending = 'Melancholic Piano Hindi Bengali';
        querySimilar = 'Atif Aslam Sad Songs';
      } else if (mood === 'romance') {
        querySpeedDial = 'Bollywood Romance Love Songs 2025';
        queryQuickPicks = 'Romantic Hindi Songs Jubin Nautiyal';
        queryTrending = 'Bengali Romance Anupam Roy';
        querySimilar = 'Mohit Chauhan Romantic Hits';
      } else if (mood === 'relax') {
        querySpeedDial = 'Indian Lo-Fi Midnight Sukoon';
        queryQuickPicks = 'Chill Bollywood Acoustic Guitar';
        queryTrending = 'Peaceful Hindi Evening Vibes';
        querySimilar = 'Prateek Kuhad Acoustic Indie';
      } else if (mood === 'feel_good') {
        querySpeedDial = 'Feel Good Bollywood Upbeat Dance';
        queryQuickPicks = 'Top Punjabi Energy Diljit AP Dhillon';
        queryTrending = 'Desi Party Hits 2025';
        querySimilar = 'Badshah Karan Aujla Bangers';
      }

      const [resSpeed, resQuick, resTrend, resSim] = await Promise.all([
        searchService.search(querySpeedDial).catch(() => ({ tracks: [] })),
        searchService.search(queryQuickPicks).catch(() => ({ tracks: [] })),
        searchService.search(queryTrending).catch(() => ({ tracks: [] })),
        searchService.search(querySimilar).catch(() => ({ tracks: [] })),
      ]);

      const speedList = (resSpeed?.tracks || []).slice(0, 9);
      const quickList = (resQuick?.tracks || []).slice(0, 8);
      const trendList = (resTrend?.tracks || []).slice(0, 8);
      const simList = (resSim?.tracks || []).slice(0, 8);

      setSpeedDialTracks(speedList);
      setQuickPicks(quickList);
      setTrendingPlaylists(trendList);
      setSimilarTracks(simList);

      if (!currentTrack && quickList.length > 0) {
        const first = quickList[0];
        setCurrentTrack(first);
        const initialQueue = quickList.slice(1);
        setQueue(initialQueue);
      }
    } catch (e) {
      console.warn('Failed to load home feed:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleMoodSelect = (moodId) => {
    setSelectedMood(moodId);
    loadHomeFeed(moodId);
  };

  // ----------------------------------------------------
  // TRACK PLAYBACK & DYNAMIC QUEUE GENERATOR
  // ----------------------------------------------------
  const handlePlayTrack = (track, trackList = []) => {
    if (!track) return;
    setCurrentTrack(track);
    setIsPlaying(true);
    setCurrentTime(0);

    // If an explicit trackList was provided, seed the queue with the rest of the list
    if (Array.isArray(trackList) && trackList.length > 0) {
      const remaining = trackList.filter(
        (t) => (t?.videoId || t?.id) !== (track?.videoId || track?.id)
      );
      setQueue(remaining);
    }

    // Immediately trigger YouTube Music Radio recommendation engine to populate "Up Next" queue
    const trackVideoId = track?.videoId || track?.id;
    if (trackVideoId) {
      searchService
        .getRadioQueue(trackVideoId, true, selectedMood, track?.title || '', track?.artist || '')
        .then((radio) => {
          if (radio && Array.isArray(radio.queue) && radio.queue.length > 0) {
            setQueue((prevQueue) => {
              const safePrev = Array.isArray(prevQueue) ? prevQueue : [];
              const existingIds = new Set(safePrev.map((q) => q?.videoId || q?.id));
              const newUniqueRadioTracks = radio.queue.filter(
                (rq) =>
                  rq &&
                  !existingIds.has(rq?.videoId || rq?.id) &&
                  (rq?.videoId || rq?.id) !== trackVideoId
              );
              return safePrev.length > 0 ? [...safePrev, ...newUniqueRadioTracks] : radio.queue;
            });
          }
        })
        .catch(() => {});
    }

    // Fetch synced lyrics for this track
    fetchLyrics(track);
  };

  const fetchLyrics = async (track) => {
    if (!track) return;
    setLoadingLyrics(true);
    try {
      const id = track?.videoId || track?.id;
      if (!id) return;
      const titleParam = encodeURIComponent(track?.title || '');
      const artistParam = encodeURIComponent(track?.artist || '');
      const res = await fetch(getApiUrl(`/api/lyrics/${encodeURIComponent(id)}?title=${titleParam}&artist=${artistParam}`));
      if (res.ok) {
        const data = await res.json();
        setLyrics(data || { lines: [], plainText: '' });
      }
    } catch (err) {
      console.warn('Lyrics fetch error:', err);
    } finally {
      setLoadingLyrics(false);
    }
  };

  // ----------------------------------------------------
  // AUTOPLAY & QUEUE TRANSITIONS
  // ----------------------------------------------------
  const handleTrackEnded = () => {
    if (isRepeat) {
      setSeekCommand({ time: 0, stamp: Date.now() });
      setIsPlaying(true);
      return;
    }

    const safeQueue = Array.isArray(queue) ? queue : [];
    if (safeQueue.length > 0) {
      const nextIndex = isShuffle ? Math.floor(Math.random() * safeQueue.length) : 0;
      const nextSong = safeQueue[nextIndex];
      const remainingQueue = safeQueue.filter((_, idx) => idx !== nextIndex);
      if (nextSong) {
        setCurrentTrack(nextSong);
        setQueue(remainingQueue);
        setIsPlaying(true);
        fetchLyrics(nextSong);
      }
    } else if (isAutoplayEnabled && currentTrack) {
      // Infinite radio autoplay
      searchService
        .getRadioQueue(
          currentTrack?.videoId || currentTrack?.id,
          true,
          selectedMood,
          currentTrack?.title || '',
          currentTrack?.artist || ''
        )
        .then((radio) => {
          if (radio && Array.isArray(radio.queue) && radio.queue.length > 0) {
            const nextSong = radio.queue[0];
            if (nextSong) {
              setCurrentTrack(nextSong);
              setQueue(radio.queue.slice(1));
              setIsPlaying(true);
              fetchLyrics(nextSong);
            }
          }
        })
        .catch(() => {});
    }
  };

  const handlePlayerError = () => {
    // Automatically skip restricted (150/101), deleted (100), or invalid (2/5) tracks immediately and silently
    handleTrackEnded();
  };

  const handleNext = () => {
    handleTrackEnded();
  };

  const handlePrevious = () => {
    if (currentTime > 4) {
      setSeekCommand({ time: 0, stamp: Date.now() });
    } else if (speedDialTracks.length > 0) {
      const prevTrack = speedDialTracks[0];
      handlePlayTrack(prevTrack, speedDialTracks);
    }
  };

  const handlePlayFromQueue = (track, index) => {
    if (!track) return;
    const safeQueue = Array.isArray(queue) ? queue : [];
    const remaining = safeQueue.filter((_, idx) => idx !== index);
    setCurrentTrack(track);
    setQueue(remaining);
    setIsPlaying(true);
    fetchLyrics(track);
  };

  // ----------------------------------------------------
  // INFINITE AUTOPLAY QUEUE EXPANDER
  // ----------------------------------------------------
  const handleFetchMoreQueue = async () => {
    if (!currentTrack) return;
    try {
      const radio = await searchService.getRadioQueue(
        currentTrack?.videoId || currentTrack?.id,
        true,
        selectedMood,
        currentTrack?.title || '',
        currentTrack?.artist || ''
      );
      if (radio && Array.isArray(radio.queue) && radio.queue.length > 0) {
        setQueue((prevQueue) => {
          const safePrev = Array.isArray(prevQueue) ? prevQueue : [];
          const existingIds = new Set(safePrev.map((q) => q?.videoId || q?.id));
          existingIds.add(currentTrack?.videoId || currentTrack?.id);
          const newTracks = radio.queue.filter(
            (rq) => rq && !existingIds.has(rq?.videoId || rq?.id)
          );
          return [...safePrev, ...newTracks];
        });
      }
    } catch (e) {
      console.warn('Failed to auto-expand infinite queue:', e);
    }
  };

  // Dynamic queue replenishment: when the queue reaches the last 3 tracks, fetch the next batch
  useEffect(() => {
    if (isAutoplayEnabled && currentTrack && Array.isArray(queue) && queue.length <= 3) {
      handleFetchMoreQueue();
    }
  }, [queue.length, isAutoplayEnabled, currentTrack]);

  const toggleLike = (track) => {
    if (!track) return;
    const id = track?.videoId || track?.id;
    if (!id) return;
    setLikedTrackIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        showToast('Removed from Liked Music');
      } else {
        next.add(id);
        showToast('Added to Liked Music');
      }
      return next;
    });
  };

  // ----------------------------------------------------
  // VOICE SEARCH INTEGRATION (Web Speech API)
  // ----------------------------------------------------
  const startVoiceSearch = () => {
    setVoiceError('');
    const SpeechRecognition =
      typeof window !== 'undefined'
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;

    if (!SpeechRecognition) {
      setVoiceError('Voice search is not supported in this browser. Please type your search.');
      return;
    }

    try {
      if (isListening && recognitionRef.current) {
        recognitionRef.current.stop();
        setIsListening(false);
        return;
      }

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-IN'; // defaults to Indian English with multilingual recognition

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceError('');
      };

      recognition.onresult = (event) => {
        const transcript = event?.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setSearchQuery(transcript);
          executeSearch(transcript, searchFilter);
        }
        setIsListening(false);
      };

      recognition.onerror = (event) => {
        if (event?.error === 'not-allowed') {
          setVoiceError('Microphone permission denied. Please allow microphone access in settings.');
        } else if (event?.error !== 'no-speech') {
          setVoiceError(`Voice input: ${event?.error || 'error'}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.warn('Failed to start speech recognition:', err);
      setVoiceError('Could not access microphone.');
      setIsListening(false);
    }
  };

  const executeSearch = async (queryText, filter) => {
    const trimmed = (queryText || '').trim();
    if (!trimmed) return;

    setIsSearching(true);
    try {
      const res = await searchService.search(trimmed, filter);
      setSearchResults(res?.tracks || []);
      const sugg = await searchService.getSuggestions(trimmed);
      setSearchSuggestions(sugg || []);
    } catch (err) {
      console.warn('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    executeSearch(searchQuery, searchFilter);
  };

  const formatTime = (secs) => {
    if (isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Filtered search results by category
  const topResult = searchResults.length > 0 ? searchResults[0] : null;
  const categorizedArtists = Array.from(
    new Set((searchResults || []).map((t) => t?.artist).filter(Boolean))
  ).map((artistName) => {
    const track = (searchResults || []).find((t) => t?.artist === artistName);
    return {
      artist: artistName,
      thumbnail:
        track?.thumbnail ||
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80',
    };
  });

  return (
    <div className="min-h-screen bg-[#030303] text-white flex flex-col font-sans select-none pb-28">
      {/* ======================================================== */}
      {/* 100% INVISIBLE HEADLESS YOUTUBE PLAYER ENGINE */}
      {/* ======================================================== */}
      <YouTubePlayerEngine
        videoId={currentTrack?.videoId || currentTrack?.id}
        isPlaying={isPlaying}
        volume={isMuted ? 0 : volume}
        onProgress={(time) => setCurrentTime(time)}
        onDuration={(dur) => setDuration(dur)}
        onEnded={handleTrackEnded}
        onError={handlePlayerError}
        seekCommand={seekCommand}
      />

      {/* ======================================================== */}
      {/* 1. TOP AMBIENT BRANDING BAR */}
      {/* ======================================================== */}
      <header className="sticky top-0 z-30 bg-[#030303]/95 backdrop-blur-md border-b border-white/5 px-4 py-2.5">
        <div className="flex items-center justify-between">
          {/* Soundora Logo */}
          <div
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="h-7 w-7 rounded-full bg-[#FF0000] flex items-center justify-center shadow-md shadow-[#FF0000]/30 group-hover:scale-105 transition-transform">
              <Play className="h-3.5 w-3.5 fill-white text-white ml-0.5" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-bold tracking-tight text-white">
                Soundora
              </span>
            </div>
          </div>

          {/* Right Action Icons: Cast, Notification, Avatar */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => showToast('Cast is ready to connect with nearby speakers.')}
              className="p-1.5 text-white/90 hover:text-white rounded-full hover:bg-white/10 transition-colors"
              title="Connect Device (Cast)"
            >
              <Cast className="h-5 w-5" />
            </button>

            <button
              onClick={() => showToast('No new notifications')}
              className="relative p-1.5 text-white/90 hover:text-white rounded-full hover:bg-white/10 transition-colors"
              title="Notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#FF0000]" />
            </button>

            <div className="h-7 w-7 rounded-full bg-[#212121] border border-white/20 flex items-center justify-center font-bold text-xs text-white shadow">
              S
            </div>
          </div>
        </div>

        {/* 2. MOOD FILTER CHIPS BAR (CLEAN PLAIN TEXT, NO EMOJIS) */}
        {activeTab === 'home' && (
          <div className="flex items-center gap-2 overflow-x-auto pt-3 pb-1 scrollbar-none">
            {moodChips.map((chip) => {
              const isSelected = selectedMood === chip.id;
              return (
                <button
                  key={chip.id}
                  onClick={() => handleMoodSelect(chip.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-white text-black font-bold shadow-md'
                      : 'bg-[#212121] text-[#E0E0E0] hover:bg-[#2A2A2A] border border-white/5'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* ======================================================== */}
      {/* SCREEN CONTENT ROUTER */}
      {/* ======================================================== */}
      <main className="flex-1 px-4 py-3 max-w-4xl mx-auto w-full">
        {/* ==================================== */}
        {/* HOME SCREEN */}
        {/* ==================================== */}
        {activeTab === 'home' && (
          <div className="space-y-7">
            {/* 1. SPEED DIAL (3x3 Grid of Square Cards) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#AAAAAA]">
                  START RADIO FROM A SONG
                </span>
                <span className="text-xs text-[#888888] font-mono">
                  {speedDialTracks.length} tracks
                </span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-white mb-3">Speed dial</h2>

              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {(speedDialTracks || []).slice(0, 9).map((track) => {
                  const isCurrent =
                    (currentTrack?.videoId || currentTrack?.id) === (track?.videoId || track?.id);
                  return (
                    <div
                      key={track?.videoId || track?.id}
                      onClick={() => handlePlayTrack(track, speedDialTracks)}
                      className="group relative flex flex-col bg-[#212121] rounded-xl p-2 cursor-pointer hover:bg-[#2A2A2A] transition-all border border-white/5"
                    >
                      <div className="relative aspect-square w-full rounded-lg overflow-hidden mb-1.5 bg-[#121212]">
                        <img
                          src={
                            track?.thumbnailLarge ||
                            track?.thumbnail ||
                            'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80'
                          }
                          alt={track?.title || 'Track'}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                        {isCurrent && isPlaying ? (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <div className="flex items-end gap-1 h-5">
                              <span className="w-1 bg-[#FF0000] rounded-full animate-bounce"></span>
                              <span className="w-1 bg-[#FF0000] rounded-full animate-bounce [animation-delay:0.2s]"></span>
                              <span className="w-1 bg-[#FF0000] rounded-full animate-bounce [animation-delay:0.4s]"></span>
                            </div>
                          </div>
                        ) : (
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <div className="h-8 w-8 rounded-full bg-[#FF0000] flex items-center justify-center text-white shadow-lg shadow-[#FF0000]/40">
                              <Play className="h-4 w-4 fill-white ml-0.5" />
                            </div>
                          </div>
                        )}
                      </div>
                      <p
                        className={`truncate text-xs font-semibold ${
                          isCurrent ? 'text-[#FF0000]' : 'text-white'
                        }`}
                      >
                        {track?.title || 'Unknown Song'}
                      </p>
                      <p className="truncate text-[10px] text-[#AAAAAA]">
                        {track?.artist || 'YouTube Music'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. QUICK PICKS (Vertical List of Rows with "Play all") */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#AAAAAA]">
                    LISTEN AGAIN
                  </span>
                  <h2 className="text-xl font-bold tracking-tight text-white">Quick picks</h2>
                </div>
                <button
                  onClick={() => {
                    if (quickPicks.length > 0) {
                      handlePlayTrack(quickPicks[0], quickPicks);
                    }
                  }}
                  className="flex items-center gap-1.5 rounded-full bg-[#212121] hover:bg-[#2A2A2A] text-white text-xs font-semibold px-3.5 py-1.5 border border-white/10 transition-colors"
                >
                  <Play className="h-3 w-3 fill-white" />
                  <span>Play all</span>
                </button>
              </div>

              <div className="space-y-1.5">
                {(quickPicks || []).slice(0, 4).map((track, idx) => {
                  const isCurrent =
                    (currentTrack?.videoId || currentTrack?.id) === (track?.videoId || track?.id);
                  const viewCounts = [
                    '2.6 crore plays',
                    '4.8M plays',
                    '1.2 crore plays',
                    '8.9M plays',
                  ];
                  const playStat = viewCounts[idx % viewCounts.length];
                  return (
                    <div
                      key={track?.videoId || track?.id || idx}
                      onClick={() => handlePlayTrack(track, quickPicks)}
                      className="group flex items-center justify-between p-2 rounded-xl hover:bg-[#212121] cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative h-12 w-12 rounded-lg overflow-hidden flex-shrink-0 bg-[#212121]">
                          <img
                            src={
                              track?.thumbnail ||
                              'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80'
                            }
                            alt={track?.title || 'Track'}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                          {isCurrent && isPlaying && (
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                              <span className="h-2.5 w-2.5 rounded-full bg-[#FF0000] animate-ping" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-semibold ${
                              isCurrent ? 'text-[#FF0000]' : 'text-white'
                            }`}
                          >
                            {track?.title || 'Song'}
                          </p>
                          <p className="truncate text-xs text-[#AAAAAA]">
                            {track?.artist || 'Artist'} &bull; {playStat}
                          </p>
                        </div>
                      </div>

                      <div
                        className="flex items-center gap-2 flex-shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => toggleLike(track)}
                          className="p-2 text-[#AAAAAA] hover:text-[#FF0000] transition-colors"
                          title="Like"
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              likedTrackIds.has(track?.videoId || track?.id)
                                ? 'fill-[#FF0000] text-[#FF0000]'
                                : ''
                            }`}
                          />
                        </button>
                        <button
                          onClick={() => showToast(`${track?.title} options`)}
                          className="p-2 text-[#AAAAAA] hover:text-white"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. TRENDING COMMUNITY PLAYLISTS */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#AAAAAA]">
                    COMMUNITY VIBE
                  </span>
                  <h2 className="text-xl font-bold tracking-tight text-white">
                    Trending community playlists
                  </h2>
                </div>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                {(trendingPlaylists || []).map((track, i) => (
                  <div
                    key={track?.videoId || track?.id || i}
                    onClick={() => handlePlayTrack(track, trendingPlaylists)}
                    className="flex-shrink-0 w-36 sm:w-40 group cursor-pointer"
                  >
                    <div className="relative aspect-square w-full rounded-2xl overflow-hidden mb-2 bg-[#212121]">
                      <img
                        src={
                          track?.thumbnailLarge ||
                          track?.thumbnail ||
                          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80'
                        }
                        alt={track?.title || 'Playlist'}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                      <div className="absolute bottom-2 left-2 bg-black/75 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] text-white font-medium">
                        Playlist
                      </div>
                    </div>
                    <p className="truncate text-xs font-bold text-white group-hover:text-[#FF0000] transition-colors">
                      {track?.title || 'Trending Mix'}
                    </p>
                    <p className="truncate text-[11px] text-[#AAAAAA]">
                      Soundora &bull; {track?.artist || 'Featured'}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. SIMILAR TO [ARTIST] */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#AAAAAA]">
                    MORE LIKE THIS
                  </span>
                  <h2 className="text-xl font-bold tracking-tight text-white">
                    Similar to {currentTrack?.artist || 'Arijit Singh'}
                  </h2>
                </div>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                {(similarTracks || []).map((track, i) => (
                  <div
                    key={track?.videoId || track?.id || i}
                    onClick={() => handlePlayTrack(track, similarTracks)}
                    className="flex-shrink-0 w-36 group cursor-pointer"
                  >
                    <div className="relative aspect-square w-full rounded-2xl overflow-hidden mb-2 bg-[#212121]">
                      <img
                        src={
                          track?.thumbnailLarge ||
                          track?.thumbnail ||
                          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80'
                        }
                        alt={track?.title || 'Track'}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>
                    <p className="truncate text-xs font-bold text-white group-hover:text-[#FF0000] transition-colors">
                      {track?.title || 'Song'}
                    </p>
                    <p className="truncate text-[11px] text-[#AAAAAA]">
                      {track?.artist || 'Artist'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================================== */}
        {/* SAMPLES TAB */}
        {/* ==================================== */}
        {activeTab === 'samples' && (
          <div className="space-y-4 py-3">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Compass className="h-6 w-6 text-[#FF0000]" />
                Samples
              </h2>
              <p className="text-xs text-[#AAAAAA] mt-1">
                Short musical hooks & audio snippets from Indian and international artists
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(speedDialTracks || []).map((track) => (
                <div
                  key={track?.videoId || track?.id}
                  onClick={() => handlePlayTrack(track, speedDialTracks)}
                  className="relative aspect-[9/16] rounded-2xl overflow-hidden bg-[#1E1E1E] cursor-pointer group shadow-xl border border-white/5"
                >
                  <img
                    src={
                      track?.thumbnailLarge ||
                      track?.thumbnail ||
                      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80'
                    }
                    alt={track?.title || 'Sample'}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent p-3 flex flex-col justify-end">
                    <p className="text-xs font-bold text-white line-clamp-1">
                      {track?.title || 'Track'}
                    </p>
                    <p className="text-[10px] text-[#AAAAAA] line-clamp-1">
                      {track?.artist || 'Artist'}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[10px] bg-[#FF0000] px-2.5 py-1 rounded-full text-white font-bold flex items-center gap-1 shadow">
                        <Play className="h-2.5 w-2.5 fill-white" />
                        Play Track
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================================== */}
        {/* SEARCH TAB (VOICE MIC + CATEGORIES) */}
        {/* ==================================== */}
        {activeTab === 'search' && (
          <div className="space-y-4">
            {/* Search Input Bar with Voice Mic */}
            <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
              <div className="relative flex-1 flex items-center">
                <Search className="absolute left-3.5 h-4 w-4 text-[#AAAAAA]" />
                <input
                  type="text"
                  placeholder="Search songs, artists, albums, podcasts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-12 w-full rounded-full bg-[#212121] pl-10 pr-24 text-sm text-white placeholder-[#888888] border border-white/10 focus:border-[#FF0000] focus:outline-none transition-colors"
                  autoFocus
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchResults([]);
                    }}
                    className="absolute right-12 text-xs text-[#AAAAAA] hover:text-white px-2 py-1"
                  >
                    Clear
                  </button>
                )}

                {/* Voice Search Button */}
                <button
                  type="button"
                  onClick={startVoiceSearch}
                  className={`absolute right-2 p-2 rounded-full transition-all ${
                    isListening
                      ? 'bg-[#FF0000] text-white animate-pulse shadow-lg shadow-[#FF0000]/50 ring-2 ring-[#FF0000]'
                      : 'text-[#AAAAAA] hover:text-white hover:bg-white/10'
                  }`}
                  title="Search with Voice (Microphone)"
                >
                  {isListening ? (
                    <Mic className="h-4.5 w-4.5 animate-bounce" />
                  ) : (
                    <Mic className="h-4.5 w-4.5" />
                  )}
                </button>
              </div>
            </form>

            {/* Listening Feedback Banner */}
            {isListening && (
              <div className="p-3 bg-[#FF0000]/15 border border-[#FF0000]/40 rounded-xl flex items-center justify-between text-xs text-[#FF5252]">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#FF0000] animate-ping" />
                  <span>Listening... Speak now (e.g. &quot;Arijit Singh Romantic Songs&quot;)</span>
                </div>
                <button
                  onClick={() => setIsListening(false)}
                  className="text-white hover:underline text-[11px]"
                >
                  Cancel
                </button>
              </div>
            )}

            {voiceError && (
              <div className="p-2.5 bg-red-950/40 border border-red-800/40 rounded-xl text-xs text-red-300">
                {voiceError}
              </div>
            )}

            {/* Category Filter Pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {['all', 'songs', 'artists', 'albums', 'videos'].map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    setSearchFilter(f);
                    if (searchQuery) executeSearch(searchQuery, f);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                    searchFilter === f
                      ? 'bg-white text-black font-bold'
                      : 'bg-[#212121] text-[#AAAAAA] hover:bg-[#2A2A2A] border border-white/5'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Results Rendering */}
            {isSearching ? (
              <div className="py-16 text-center text-sm text-[#AAAAAA]">
                <div className="inline-block h-7 w-7 animate-spin rounded-full border-2 border-[#FF0000] border-t-transparent mb-2" />
                <p>Searching live YouTube Music catalog...</p>
              </div>
            ) : searchResults.length > 0 ? (
              <div className="space-y-4">
                {/* 1. TOP RESULT HIGHLIGHT */}
                {topResult && searchFilter === 'all' && (
                  <div className="p-3.5 bg-gradient-to-r from-[#202020] to-[#161616] rounded-2xl border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={
                          topResult?.thumbnailLarge ||
                          topResult?.thumbnail ||
                          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80'
                        }
                        alt={topResult?.title || 'Top Result'}
                        className="h-16 w-16 rounded-xl object-cover flex-shrink-0 shadow-lg"
                      />
                      <div className="min-w-0">
                        <span className="text-[9px] uppercase font-bold text-[#FF1744] tracking-wider">
                          Top Result
                        </span>
                        <h3 className="text-sm font-bold text-white truncate mt-0.5">
                          {topResult?.title}
                        </h3>
                        <p className="text-xs text-[#AAAAAA] truncate">
                          Song &bull; {topResult?.artist} &bull; {topResult?.durationFormatted}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handlePlayTrack(topResult, searchResults)}
                      className="h-10 w-10 rounded-full bg-[#FF0000] flex items-center justify-center text-white shadow-lg shadow-[#FF0000]/40 hover:scale-105 transition-transform flex-shrink-0 ml-2"
                    >
                      <Play className="h-5 w-5 fill-white ml-0.5" />
                    </button>
                  </div>
                )}

                {/* 2. ARTISTS CAROUSEL */}
                {(searchFilter === 'all' || searchFilter === 'artists') &&
                  categorizedArtists.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#AAAAAA] mb-2">
                        Artists
                      </h4>
                      <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
                        {categorizedArtists.slice(0, 5).map((a, idx) => (
                          <div
                            key={idx}
                            onClick={() => {
                              setSearchQuery(a.artist);
                              executeSearch(a.artist, 'songs');
                            }}
                            className="flex-shrink-0 text-center w-20 cursor-pointer group"
                          >
                            <div className="h-16 w-16 rounded-full overflow-hidden mx-auto mb-1.5 ring-2 ring-white/10 group-hover:ring-[#FF0000] transition-all bg-[#242424]">
                              <img
                                src={a.thumbnail}
                                alt={a.artist}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <p className="text-[11px] font-semibold text-white truncate">
                              {a.artist}
                            </p>
                            <span className="text-[9px] text-[#888888]">Artist</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {/* 3. SONGS LIST */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#AAAAAA] mb-2">
                    Songs
                  </h4>
                  <div className="space-y-1.5">
                    {(searchResults || []).map((track) => (
                      <div
                        key={track?.videoId || track?.id}
                        onClick={() => handlePlayTrack(track, searchResults)}
                        className="flex items-center justify-between p-2 rounded-xl hover:bg-white/10 cursor-pointer transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={
                              track?.thumbnail ||
                              'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80'
                            }
                            alt={track?.title || 'Song'}
                            className="h-12 w-12 rounded-lg object-cover flex-shrink-0 bg-[#212121]"
                            loading="lazy"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white group-hover:text-[#FF1744] transition-colors">
                              {track?.title}
                            </p>
                            <p className="truncate text-xs text-[#AAAAAA]">
                              {track?.artist} &bull; {track?.durationFormatted || '3:30'}
                            </p>
                          </div>
                        </div>

                        <div
                          className="flex items-center gap-2 flex-shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => toggleLike(track)}
                            className="p-2 text-[#AAAAAA] hover:text-[#FF0000]"
                          >
                            <Heart
                              className={`h-4 w-4 ${
                                likedTrackIds.has(track?.videoId || track?.id)
                                  ? 'fill-[#FF0000] text-[#FF0000]'
                                  : ''
                              }`}
                            />
                          </button>
                          <button
                            onClick={() => handlePlayTrack(track, searchResults)}
                            className="h-8 w-8 rounded-full bg-white/10 hover:bg-[#FF0000] flex items-center justify-center text-white transition-colors"
                          >
                            <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#AAAAAA]">
                  Trending Searches in India
                </h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Arijit Singh Acoustic Love',
                    'Diljit Dosanjh Bangers',
                    'Bengali Melodies Anupam Roy',
                    'Indian Lo-Fi Midnight Sukoon',
                    'Coke Studio India Hits',
                    'Karan Aujla Punjabi Pop',
                    'Shreya Ghoshal Soulful',
                    'Pritam Bollywood Classics',
                  ].map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSearchQuery(s);
                        executeSearch(s, searchFilter);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-[#212121] text-xs text-white border border-white/5 hover:bg-white/10 hover:border-[#FF0000]/40 transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================================== */}
        {/* LIBRARY TAB */}
        {/* ==================================== */}
        {activeTab === 'library' && (
          <div className="space-y-4 py-2">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Library className="h-6 w-6 text-[#FF0000]" />
              Library
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#1E1E1E] p-4 rounded-2xl border border-white/5">
                <Heart className="h-6 w-6 text-[#FF0000] fill-[#FF0000] mb-2" />
                <h4 className="font-bold text-sm">Liked Music</h4>
                <p className="text-xs text-[#AAAAAA] mt-0.5">{likedTrackIds.size} saved tracks</p>
              </div>

              <div className="bg-[#1E1E1E] p-4 rounded-2xl border border-white/5">
                <Radio className="h-6 w-6 text-[#FF1744] mb-2" />
                <h4 className="font-bold text-sm">Smart Radio</h4>
                <p className="text-xs text-[#AAAAAA] mt-0.5">Infinite mood lock stream</p>
              </div>
            </div>

            <h3 className="text-sm font-bold text-white pt-3">Recently Played</h3>
            <div className="space-y-1.5">
              {(quickPicks || []).slice(0, 5).map((track) => (
                <div
                  key={track?.videoId || track?.id}
                  onClick={() => handlePlayTrack(track, quickPicks)}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/10 cursor-pointer group"
                >
                  <img
                    src={
                      track?.thumbnail ||
                      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80'
                    }
                    alt={track?.title || 'Recent Track'}
                    className="h-10 w-10 rounded-lg object-cover bg-[#242424]"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-white group-hover:text-[#FF1744] transition-colors">
                      {track?.title}
                    </p>
                    <p className="truncate text-[11px] text-[#AAAAAA]">{track?.artist}</p>
                  </div>
                  <Play className="h-3.5 w-3.5 text-[#AAAAAA] group-hover:text-white" />
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ======================================================== */}
      {/* 3. PERSISTENT FLOATING MINI-PLAYER BAR */}
      {/* ======================================================== */}
      {currentTrack && (
        <div
          id="soundora-floating-miniplayer"
          className="fixed bottom-[58px] left-0 right-0 z-40 px-2 sm:px-4 max-w-xl mx-auto"
        >
          <div
            onClick={() => setIsFullscreenPlayerOpen(true)}
            className="relative cursor-pointer overflow-hidden rounded-xl bg-[#212121] border border-white/10 p-2 shadow-2xl transition-all hover:bg-[#262626]"
          >
            {/* Top Crimson Progress Tracking Line */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/10">
              <div
                className="h-full bg-[#FF0000] transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-0.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={
                    currentTrack?.thumbnail ||
                    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80'
                  }
                  alt={currentTrack?.title || 'Playing track'}
                  className="h-10 w-10 rounded-lg object-cover flex-shrink-0 bg-black"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">
                    {currentTrack?.title || 'Unknown Title'}
                  </p>
                  <p className="truncate text-[10px] text-[#AAAAAA]">
                    {currentTrack?.artist || 'Unknown Artist'}
                  </p>
                </div>
              </div>

              <div
                className="flex items-center gap-1 flex-shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => showToast('Cast is ready to connect')}
                  className="p-2 text-white/80 hover:text-white"
                  title="Cast"
                >
                  <Cast className="h-4 w-4" />
                </button>

                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="h-9 w-9 rounded-full bg-white text-black flex items-center justify-center shadow font-bold hover:scale-105 transition-transform"
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4 fill-black" />
                  ) : (
                    <Play className="h-4 w-4 fill-black ml-0.5" />
                  )}
                </button>

                <button
                  onClick={handleNext}
                  className="p-2 text-white/80 hover:text-white"
                  title="Next"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. FULLSCREEN NOW PLAYING SCREEN (EXACT YOUTUBE MUSIC REPLICA) */}
      {/* ======================================================== */}
      {isFullscreenPlayerOpen && currentTrack && (
        <SoundoraNowPlaying
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          volume={volume}
          isMuted={isMuted}
          queue={queue}
          likedTrackIds={likedTrackIds}
          isShuffle={isShuffle}
          isRepeat={isRepeat}
          isAutoplayEnabled={isAutoplayEnabled}
          lyrics={lyrics}
          loadingLyrics={loadingLyrics}
          selectedMood={selectedMood}
          onClose={() => setIsFullscreenPlayerOpen(false)}
          onPlayPause={() => setIsPlaying(!isPlaying)}
          onSeek={(newTime) => {
            setCurrentTime(newTime);
            setSeekCommand({ time: newTime, stamp: Date.now() });
          }}
          onNext={handleNext}
          onPrevious={handlePrevious}
          onToggleShuffle={() => setIsShuffle(!isShuffle)}
          onToggleRepeat={() => setIsRepeat(!isRepeat)}
          onToggleLike={toggleLike}
          onPlayFromQueue={handlePlayFromQueue}
          onToggleAutoplay={() => setIsAutoplayEnabled(!isAutoplayEnabled)}
          onFetchMoreQueue={handleFetchMoreQueue}
        />
      )}

      {/* ======================================================== */}
      {/* 5. BOTTOM NAVIGATION BAR */}
      {/* ======================================================== */}
      <nav
        id="soundora-bottom-nav"
        className="fixed bottom-0 left-0 right-0 z-30 bg-[#030303] border-t border-[#212121] px-4 py-1.5"
      >
        <div className="flex items-center justify-around max-w-md mx-auto">
          {[
            { id: 'home', label: 'Home', icon: Home },
            { id: 'samples', label: 'Samples', icon: Compass },
            { id: 'search', label: 'Search', icon: Search },
            { id: 'library', label: 'Library', icon: Library },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-1 px-3 transition-colors ${
                  isActive ? 'text-white font-bold' : 'text-[#AAAAAA] hover:text-white'
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${
                    isActive ? 'scale-105 text-[#FF0000]' : 'text-[#AAAAAA]'
                  }`}
                />
                <span className="text-[10px] mt-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Persistent Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-white text-black px-4 py-2 rounded-full text-xs font-bold shadow-2xl flex items-center gap-2 animate-in fade-in duration-150">
          <Check className="h-3.5 w-3.5 text-green-600" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default SoundoraApp;
