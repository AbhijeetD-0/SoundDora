/**
 * Soundora - Intelligent Music Streaming Engine
 * Tagline: "Feel the Music. Live the Moment."
 */

import React from 'react';
import SoundoraApp from './SoundoraApp';
import ErrorBoundary from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <SoundoraApp />
    </ErrorBoundary>
  );
}
