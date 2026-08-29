import React, { useState, useEffect } from 'react';
import { useSoundora } from './SoundoraPlayerContext';
import { offlineStorage } from '../services/offlineStorage';
import { Track, Playlist } from '../types';
import {
  Download,
  Heart,
  ListMusic,
  User,
  HardDrive,
  Trash2,
  Play,
  Plus,
  CheckCircle,
  FolderPlus,
  X,
  Disc,
} from 'lucide-react';
import { api } from '../services/api';

export const LibraryScreen: React.FC = () => {
  const {
    playTrack,
    currentTrack,
    isPlaying,
    likedTrackIds,
    toggleLike,
    downloadedTrackIds,
    deleteDownloadedTrack,
  } = useSoundora();

  const [activeSubTab, setActiveSubTab] = useState<'offline' | 'favorites' | 'playlists' | 'artists'>('offline');
  const [offlineTracks, setOfflineTracks] = useState<Track[]>([]);
  const [favoriteTracks, setFavoriteTracks] = useState<Track[]>([]);
  const [storageInfo, setStorageInfo] = useState<{ formattedSize: string; trackCount: number }>({
    formattedSize: '0 MB',
    trackCount: 0,
  });

  const [customPlaylists, setCustomPlaylists] = useState<Playlist[]>([
    {
      id: 'custom_1',
      title: 'Midnight Coding Sessions',
      description: 'Lofi and calm synth for uninterrupted focus.',
      coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&q=80',
      trackCount: 4,
      tracks: [],
      createdAt: Date.now(),
    },
    {
      id: 'custom_2',
      title: 'Acoustic Rain Essentials',
      description: 'Emotional unplugged tracks and piano ballads.',
      coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80',
      trackCount: 3,
      tracks: [],
      createdAt: Date.now(),
    },
  ]);

  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);
  const [newPlaylistTitle, setNewPlaylistTitle] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');

  // Fetch offline tracks from IndexedDB
  const refreshOfflineData = async () => {
    try {
      const tracks = await offlineStorage.getAllOfflineTracks();
      setOfflineTracks(tracks);
      const storage = await offlineStorage.getStorageUsage();
      setStorageInfo({
        formattedSize: storage.formattedSize,
        trackCount: storage.trackCount,
      });
    } catch (err) {
      console.warn('Error fetching offline tracks:', err);
    }
  };

  useEffect(() => {
    refreshOfflineData();
  }, [downloadedTrackIds]);

  // Load all tracks to populate favorites & artists
  useEffect(() => {
    api.search('').then((data) => {
      const tracks = data.tracks || [];
      const favs = tracks.filter((t) => likedTrackIds.has(t.id));
      setFavoriteTracks(favs);
    });
  }, [likedTrackIds]);

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistTitle.trim()) return;

    const newPl: Playlist = {
      id: `custom_${Date.now()}`,
      title: newPlaylistTitle.trim(),
      description: newPlaylistDesc.trim() || 'Custom user playlist',
      coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80',
      trackCount: 0,
      tracks: [],
      createdAt: Date.now(),
      isCustom: true,
    };

    setCustomPlaylists((prev) => [newPl, ...prev]);
    setNewPlaylistTitle('');
    setNewPlaylistDesc('');
    setIsCreatePlaylistOpen(false);
  };

  const artistsList = [
    { name: 'Adele', genre: 'Acoustic Soul', tracksCount: 12, thumb: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80' },
    { name: 'Olivia Rodrigo', genre: 'Indie Folk / Pop', tracksCount: 8, thumb: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&q=80' },
    { name: 'The Weeknd', genre: 'Synthwave / R&B', tracksCount: 15, thumb: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&q=80' },
    { name: 'Lofi Fruits Music', genre: 'Chillhop', tracksCount: 24, thumb: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&q=80' },
    { name: 'Taylor Swift', genre: 'Folk / Pop', tracksCount: 18, thumb: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80' },
  ];

  return (
    <div id="soundora-library-screen" className="pb-36 pt-4 px-4 sm:px-6 max-w-5xl mx-auto space-y-6">
      {/* Header with Storage Quota Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Your Soundora Library
          </h1>
          <p className="text-xs sm:text-sm text-[#9E9E9E]">
            Offline downloads, saved playlists, and curated favorites
          </p>
        </div>

        {/* Offline Storage Status Indicator */}
        <div className="flex items-center gap-2 rounded-2xl bg-[#1E1E1E] px-4 py-2.5 border border-white/10 text-xs">
          <HardDrive className="h-4 w-4 text-[#FF1744]" />
          <div>
            <span className="font-semibold text-white">IndexedDB Storage: </span>
            <span className="text-[#83B3B3] font-medium">{storageInfo.formattedSize}</span>
            <span className="text-[#9E9E9E]"> ({storageInfo.trackCount} offline songs)</span>
          </div>
        </div>
      </div>

      {/* Sub-tab Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-white/10">
        <button
          onClick={() => setActiveSubTab('offline')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeSubTab === 'offline'
              ? 'soundora-gradient-bg text-white shadow-md'
              : 'text-[#9E9E9E] hover:text-white hover:bg-white/5'
          }`}
        >
          <Download className="h-4 w-4" />
          Offline Downloaded ({offlineTracks.length})
        </button>

        <button
          onClick={() => setActiveSubTab('favorites')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeSubTab === 'favorites'
              ? 'soundora-gradient-bg text-white shadow-md'
              : 'text-[#9E9E9E] hover:text-white hover:bg-white/5'
          }`}
        >
          <Heart className="h-4 w-4" />
          Favorites ({likedTrackIds.size})
        </button>

        <button
          onClick={() => setActiveSubTab('playlists')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeSubTab === 'playlists'
              ? 'soundora-gradient-bg text-white shadow-md'
              : 'text-[#9E9E9E] hover:text-white hover:bg-white/5'
          }`}
        >
          <ListMusic className="h-4 w-4" />
          Custom Playlists ({customPlaylists.length})
        </button>

        <button
          onClick={() => setActiveSubTab('artists')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeSubTab === 'artists'
              ? 'soundora-gradient-bg text-white shadow-md'
              : 'text-[#9E9E9E] hover:text-white hover:bg-white/5'
          }`}
        >
          <User className="h-4 w-4" />
          Artists
        </button>
      </div>

      {/* Subtab 1: OFFLINE DOWNLOADS (IndexedDB direct playback) */}
      {activeSubTab === 'offline' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-400" />
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                100% Offline Ready
              </span>
            </div>
            <span className="text-xs text-[#9E9E9E]">
              Plays without internet connection
            </span>
          </div>

          {offlineTracks.length === 0 ? (
            <div className="rounded-3xl bg-[#1E1E1E] p-8 text-center space-y-3 border border-white/5">
              <Download className="mx-auto h-12 w-12 text-[#9E9E9E]/40" />
              <h3 className="text-base font-bold text-white">No Offline Tracks Downloaded Yet</h3>
              <p className="text-xs text-[#9E9E9E] max-w-sm mx-auto">
                Click the download icon on any song to save the high-res audio stream directly to your local IndexedDB storage.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {offlineTracks.map((track) => {
                const isCurrentlyPlaying = currentTrack?.id === track.id && isPlaying;
                return (
                  <div
                    key={track.id}
                    onClick={() => playTrack(track, offlineTracks)}
                    className="group flex items-center justify-between rounded-2xl bg-[#1E1E1E] p-3 transition-all hover:bg-white/10 cursor-pointer border border-white/5 hover:border-emerald-500/30"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={track.thumbnail}
                        alt={track.title}
                        className="h-12 w-12 rounded-xl object-cover flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className={`truncate text-sm font-semibold ${
                            currentTrack?.id === track.id ? 'text-[#FF1744]' : 'text-white'
                          }`}>
                            {track.title}
                          </p>
                          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                            Offline Blob
                          </span>
                        </div>
                        <p className="truncate text-xs text-[#9E9E9E]">
                          {track.artist} &bull; {track.album}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={async () => {
                          await deleteDownloadedTrack(track.id);
                          await refreshOfflineData();
                        }}
                        className="p-2 text-[#9E9E9E] hover:text-red-400 transition-colors"
                        title="Delete from offline storage"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => playTrack(track, offlineTracks)}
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

      {/* Subtab 2: FAVORITES */}
      {activeSubTab === 'favorites' && (
        <div className="space-y-3">
          {favoriteTracks.length === 0 ? (
            <div className="rounded-3xl bg-[#1E1E1E] p-8 text-center space-y-3 border border-white/5">
              <Heart className="mx-auto h-12 w-12 text-[#9E9E9E]/40" />
              <h3 className="text-base font-bold text-white">No Favorite Songs Yet</h3>
              <p className="text-xs text-[#9E9E9E] max-w-sm mx-auto">
                Tap the heart button on any track to add it to your personal favorites collection.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {favoriteTracks.map((track) => (
                <div
                  key={track.id}
                  onClick={() => playTrack(track, favoriteTracks)}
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
                      onClick={() => toggleLike(track)}
                      className="p-2 text-[#FF1744]"
                    >
                      <Heart className="h-4 w-4 fill-[#FF1744]" />
                    </button>
                    <button
                      onClick={() => playTrack(track, favoriteTracks)}
                      className="flex h-9 w-9 items-center justify-center rounded-full soundora-gradient-bg text-white shadow-md transition-transform group-hover:scale-105"
                    >
                      <Play className="h-4 w-4 fill-white ml-0.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Subtab 3: CUSTOM PLAYLISTS */}
      {activeSubTab === 'playlists' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#83B3B3]">
              Your Playlists
            </span>
            <button
              onClick={() => setIsCreatePlaylistOpen(true)}
              className="flex items-center gap-1.5 rounded-full soundora-gradient-bg px-4 py-2 text-xs font-bold text-white shadow-md hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Create Playlist
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {customPlaylists.map((pl) => (
              <div
                key={pl.id}
                className="flex items-center gap-3.5 rounded-2xl bg-[#1E1E1E] p-3.5 border border-white/5 hover:border-[#FF1744]/40 cursor-pointer transition-all hover:bg-white/10"
              >
                <img
                  src={pl.coverUrl}
                  alt={pl.title}
                  className="h-16 w-16 rounded-xl object-cover flex-shrink-0 shadow-md"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-white truncate">
                    {pl.title}
                  </h3>
                  <p className="text-xs text-[#9E9E9E] line-clamp-1 mt-0.5">
                    {pl.description}
                  </p>
                  <span className="text-[11px] text-[#83B3B3] block mt-1">
                    {pl.trackCount} tracks
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subtab 4: ARTISTS */}
      {activeSubTab === 'artists' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {artistsList.map((artist, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center rounded-2xl bg-[#1E1E1E] p-4 text-center border border-white/5 hover:border-[#FF1744]/40 cursor-pointer transition-all hover:bg-white/10"
            >
              <img
                src={artist.thumb}
                alt={artist.name}
                className="h-20 w-20 rounded-full object-cover shadow-lg mb-3 border-2 border-white/10"
              />
              <h3 className="text-sm font-bold text-white truncate w-full">
                {artist.name}
              </h3>
              <p className="text-xs text-[#9E9E9E] mt-0.5">{artist.genre}</p>
              <span className="text-[11px] text-[#FF1744] font-medium mt-2">
                {artist.tracksCount} tracks in catalog
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Create Playlist Modal */}
      {isCreatePlaylistOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-3xl bg-[#1E1E1E] border border-white/10 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <FolderPlus className="h-5 w-5 text-[#FF1744]" />
                New Playlist
              </h2>
              <button
                onClick={() => setIsCreatePlaylistOpen(false)}
                className="p-1 text-[#9E9E9E] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePlaylist} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#83B3B3] block mb-1">
                  Playlist Title
                </label>
                <input
                  type="text"
                  required
                  value={newPlaylistTitle}
                  onChange={(e) => setNewPlaylistTitle(e.target.value)}
                  placeholder="e.g. Rainy Day Acoustic"
                  className="w-full rounded-xl bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-[#9E9E9E] border border-white/10 focus:border-[#FF1744] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#83B3B3] block mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newPlaylistDesc}
                  onChange={(e) => setNewPlaylistDesc(e.target.value)}
                  placeholder="Describe the mood or vibe..."
                  className="w-full rounded-xl bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-[#9E9E9E] border border-white/10 focus:border-[#FF1744] focus:outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreatePlaylistOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-medium text-[#9E9E9E] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full soundora-gradient-bg px-5 py-2 text-xs font-bold text-white shadow-md hover:opacity-90"
                >
                  Create Playlist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
