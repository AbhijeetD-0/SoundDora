import React, { useState, useEffect, useRef } from 'react';

export const AudioPlayer = ({ track, isPlaying, onPlayPauseChange }) => {
  const audioRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);

  useEffect(() => {
    if (!audioRef.current || !track) return;

    // Use the backend audio proxy endpoint
    const streamSource = track.audioUrl || `/api/stream/${track.videoId || track.id}`;
    
    if (audioRef.current.src !== streamSource) {
      audioRef.current.src = streamSource;
      audioRef.current.load();
    }

    if (isPlaying) {
      audioRef.current.play().catch((err) => {
        console.warn('Playback error auto-handled:', err);
      });
    } else {
      audioRef.current.pause();
    }
  }, [track, isPlaying]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || track?.duration || 0);
    }
  };

  const handleSeek = (e) => {
    const seekTime = Number(e.target.value);
    setCurrentTime(seekTime);
    if (audioRef.current) {
      audioRef.current.currentTime = seekTime;
    }
  };

  const handleVolumeChange = (e) => {
    const vol = Number(e.target.value);
    setVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  const togglePlay = () => {
    const nextState = !isPlaying;
    if (onPlayPauseChange) {
      onPlayPauseChange(nextState);
    }
  };

  const formatTime = (secs) => {
    if (isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (!track) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#1E1E1E',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 1000,
        boxShadow: '0 -4px 20px rgba(0,0,0,0.5)',
      }}
    >
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleTimeUpdate}
        onEnded={() => onPlayPauseChange(false)}
        crossOrigin="anonymous"
      />

      {/* Track Info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '280px' }}>
        <img
          src={track.thumbnail}
          alt={track.title}
          style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }}
        />
        <div style={{ overflow: 'hidden' }}>
          <div style={{ fontWeight: 'bold', fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {track.title}
          </div>
          <div style={{ color: '#9E9E9E', fontSize: '12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {track.artist}
          </div>
        </div>
      </div>

      {/* Controls & Progress Bar */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', flex: 1, maxWidth: '600px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={togglePlay}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#FF1744',
              border: 'none',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isPlaying ? '❚❚' : '▶'}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
          <span style={{ fontSize: '11px', color: '#9E9E9E', width: '35px', textAlign: 'right' }}>
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min="0"
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            style={{
              flex: 1,
              accentColor: '#FF1744',
              cursor: 'pointer',
              height: '4px',
            }}
          />
          <span style={{ fontSize: '11px', color: '#9E9E9E', width: '35px' }}>
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Volume Control */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '200px', justifyContent: 'flex-end' }}>
        <span style={{ fontSize: '12px', color: '#9E9E9E' }}>🔊</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={handleVolumeChange}
          style={{ width: '80px', accentColor: '#FF1744', cursor: 'pointer' }}
        />
      </div>
    </div>
  );
};
export default AudioPlayer;
