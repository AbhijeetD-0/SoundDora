import React from 'react';
import { useSoundora } from './SoundoraPlayerContext';
import { MiniPlayer } from './MiniPlayer';
import { FullscreenPlayer } from './FullscreenPlayer';
import { EqualizerModal } from './EqualizerModal';
import { CapacitorGuideModal } from './CapacitorGuideModal';

export const SoundoraPlayer: React.FC = () => {
  const { currentTrack } = useSoundora();

  return (
    <>
      {currentTrack && <MiniPlayer />}
      <FullscreenPlayer />
      <EqualizerModal />
      <CapacitorGuideModal />
    </>
  );
};
