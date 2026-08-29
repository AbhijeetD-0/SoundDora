import React, { useState, useEffect } from 'react';
import { useSoundora } from './SoundoraPlayerContext';
import { api } from '../services/api';
import { MoodCategory, Track } from '../types';
import { Play, TrendingUp, Music, Sparkles, Disc, Radio, Flame } from 'lucide-react';

export const ExploreScreen: React.FC = () => {
  const { playTrack, currentTrack, isPlaying, setMood, setActiveTab } = useSoundora();
  const [topCharts, setTopCharts] = useState<Track[]>([]);
  const [moodCollections, setMoodCollections] = useState<
    { id: MoodCategory; name: string; gradient: string; tracks: Track[] }[]
  >([]);
  const [featuredPlaylists, setFeaturedPlaylists] = useState<
    { id: string; title: string; description: string; cover: string; trackCount: number }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getExploreData()
      .then((data) => {
        setTopCharts(data.topCharts || []);
        setMoodCollections(data.moodCollections || []);
        setFeaturedPlaylists(data.featuredPlaylists || []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const exploreCategories = [
    { id: 'sad_acoustic' as MoodCategory, name: 'Sad / Acoustic', color: 'from-blue-900 via-indigo-900 to-[#1E1E1E]', icon: '🌧️', desc: 'Melancholic keys & guitar unplugged' },
    { id: 'chill' as MoodCategory, name: 'Chill & Lo-Fi', color: 'from-teal-900 via-emerald-950 to-[#1E1E1E]', icon: '☕', desc: 'Sunset coffee beats & smooth vibes' },
    { id: 'workout' as MoodCategory, name: 'Workout & EDM', color: 'from-red-900 via-rose-950 to-[#1E1E1E]', icon: '⚡', desc: 'High BPM bass drops & gym fuel' },
    { id: 'romantic' as MoodCategory, name: 'Romance & Love', color: 'from-pink-900 via-rose-900 to-[#1E1E1E]', icon: '💖', desc: 'Sweet acoustic ballads & slow dance' },
    { id: 'focus' as MoodCategory, name: 'Focus & Ambient', color: 'from-purple-900 via-slate-950 to-[#1E1E1E]', icon: '🧠', desc: 'Deep alpha binaural coding flows' },
    { id: 'party' as MoodCategory, name: 'Party & Upbeat', color: 'from-amber-700 via-orange-950 to-[#1E1E1E]', icon: '🎉', desc: 'Club anthems and nu-disco rhythms' },
  ];

  return (
    <div id="soundora-explore-screen" className="pb-36 pt-4 px-4 sm:px-6 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Explore YouTube Music Catalog
        </h1>
        <p className="text-xs sm:text-sm text-[#9E9E9E]">
          Discover top charts, vibe clusters, and intelligent playlists
        </p>
      </div>

      {/* Explore Category Gradient Cards */}
      <div>
        <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#FF1744]" />
          Browse by Mood & Genre
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {exploreCategories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => {
                setMood(cat.id);
                setActiveTab('home');
              }}
              className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${cat.color} p-4 border border-white/10 shadow-lg cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:border-[#FF1744]/50`}
            >
              <div className="flex justify-between items-start">
                <span className="text-2xl">{cat.icon}</span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-white/50 group-hover:text-white transition-colors">
                  Play Vibe
                </span>
              </div>

              <div className="mt-4">
                <h3 className="text-base font-bold text-white group-hover:text-[#FF1744] transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-white/70 mt-1 line-clamp-1">
                  {cat.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Charts Leaderboard */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-[#FF1744]" />
            Soundora Global Top Charts
          </h2>
          <span className="text-xs text-[#83B3B3]">Weekly Rankings</span>
        </div>

        <div className="space-y-2">
          {topCharts.map((track, idx) => {
            const isCurrentlyPlaying = currentTrack?.id === track.id && isPlaying;
            return (
              <div
                key={track.id}
                onClick={() => playTrack(track, topCharts)}
                className="group flex items-center justify-between rounded-2xl bg-[#1E1E1E] p-3 transition-all hover:bg-white/10 cursor-pointer border border-white/5 hover:border-[#FF1744]/30"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`text-sm font-bold w-6 text-center ${
                    idx === 0 ? 'text-[#FF1744]' : idx === 1 ? 'text-[#E91E63]' : idx === 2 ? 'text-amber-400' : 'text-[#83B3B3]'
                  }`}>
                    #{idx + 1}
                  </span>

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

                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="hidden sm:inline-block text-xs rounded-full bg-white/5 px-2.5 py-1 text-[#83B3B3]">
                    {track.genre}
                  </span>
                  <span className="text-xs text-[#9E9E9E]">
                    {track.durationFormatted}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      playTrack(track, topCharts);
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-full soundora-gradient-bg text-white shadow-md transition-transform group-hover:scale-105"
                  >
                    <Play className="h-4 w-4 fill-white ml-0.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Featured Playlists */}
      {featuredPlaylists.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
            <Disc className="h-5 w-5 text-[#E91E63]" />
            Curated Editorial Playlists
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {featuredPlaylists.map((pl) => (
              <div
                key={pl.id}
                onClick={() => {
                  if (topCharts.length > 0) {
                    playTrack(topCharts[0], topCharts);
                  }
                }}
                className="group relative flex flex-col rounded-2xl bg-[#1E1E1E] p-4 border border-white/5 hover:border-[#FF1744]/40 cursor-pointer transition-all hover:shadow-xl"
              >
                <div className="relative aspect-video w-full overflow-hidden rounded-xl mb-3">
                  <img
                    src={pl.cover}
                    alt={pl.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2 flex items-center gap-1 text-[11px] font-semibold text-white/90">
                    <Music className="h-3.5 w-3.5 text-[#FF1744]" />
                    {pl.trackCount} Tracks
                  </div>
                </div>

                <h3 className="text-base font-bold text-white group-hover:text-[#FF1744] transition-colors">
                  {pl.title}
                </h3>
                <p className="text-xs text-[#9E9E9E] mt-1 line-clamp-2">
                  {pl.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
