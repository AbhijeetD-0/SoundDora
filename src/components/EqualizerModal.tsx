import React, { useState, useEffect, useRef } from 'react';
import { useSoundora } from './SoundoraPlayerContext';
import { audioEngine, EQ_FREQUENCIES, EQ_PRESETS } from '../services/audioEngine';
import { Sliders, X, Sparkles, Activity, Volume2, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const EqualizerModal: React.FC = () => {
  const { isEqualizerOpen, setIsEqualizerOpen, isPlaying } = useSoundora();
  const [currentPreset, setCurrentPreset] = useState('flat');
  const [bandGains, setBandGains] = useState<number[]>([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const [bassBoost, setBassBoost] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (isEqualizerOpen) {
      setCurrentPreset(audioEngine.getCurrentPreset());
      setBandGains(audioEngine.getGains());
      setBassBoost(audioEngine.getBassBoost());
    }
  }, [isEqualizerOpen]);

  // Live Spectrum Visualizer loop
  useEffect(() => {
    if (!isEqualizerOpen) {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderSpectrum = () => {
      const freqData = audioEngine.getFrequencyData();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / freqData.length) * 1.5;
      let x = 0;

      for (let i = 0; i < freqData.length; i++) {
        const barHeight = (freqData[i] / 255) * canvas.height * (isPlaying ? 0.95 : 0.05);

        // Crimson to Pink Gradient
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, '#FF1744');
        gradient.addColorStop(1, '#E91E63');

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 2, barHeight);

        x += barWidth + 1;
      }

      animationFrameRef.current = requestAnimationFrame(renderSpectrum);
    };

    renderSpectrum();

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isEqualizerOpen, isPlaying]);

  if (!isEqualizerOpen) return null;

  const handleSelectPreset = (presetId: string) => {
    audioEngine.setPreset(presetId);
    setCurrentPreset(presetId);
    setBandGains(audioEngine.getGains());
  };

  const handleGainChange = (bandIndex: number, gainVal: number) => {
    audioEngine.setBandGain(bandIndex, gainVal);
    const updated = [...bandGains];
    updated[bandIndex] = gainVal;
    setBandGains(updated);
    setCurrentPreset('custom');
  };

  const handleBassBoostChange = (val: number) => {
    audioEngine.setBassBoost(val);
    setBassBoost(val);
  };

  const handleReset = () => {
    handleSelectPreset('flat');
    handleBassBoostChange(0);
  };

  const formatFreqLabel = (freq: number) => {
    if (freq >= 1000) return `${freq / 1000}k`;
    return `${freq}Hz`;
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
        <motion.div
          id="soundora-equalizer-modal"
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.92, opacity: 0 }}
          className="relative w-full max-w-2xl rounded-3xl bg-[#1E1E1E] border border-white/10 p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl soundora-gradient-bg text-white shadow-lg">
                <Sliders className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">
                  Studio 10-Band Equalizer & DSP
                </h2>
                <p className="text-xs text-[#9E9E9E]">
                  Acoustic calibration powered by Web Audio API
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleReset}
                className="flex items-center gap-1 text-xs text-[#9E9E9E] hover:text-white px-2 py-1 rounded-lg hover:bg-white/5 transition-colors"
                title="Reset to Flat"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                id="eq-modal-close-btn"
                onClick={() => setIsEqualizerOpen(false)}
                className="p-1.5 rounded-full bg-white/5 text-[#9E9E9E] hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Real-time Visualizer Canvas */}
          <div className="relative rounded-2xl bg-black/40 p-3 border border-white/5 overflow-hidden">
            <div className="flex items-center justify-between mb-2 px-1 text-[11px] text-[#83B3B3]">
              <span className="flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-[#FF1744]" />
                Live Frequency Spectrum
              </span>
              <span className="text-[#9E9E9E]">32Hz &mdash; 16kHz</span>
            </div>
            <canvas
              ref={canvasRef}
              width={500}
              height={60}
              className="w-full h-14 rounded-lg"
            />
          </div>

          {/* Presets Grid */}
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#83B3B3] block mb-2.5">
              EQ Presets
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {EQ_PRESETS.map((preset) => {
                const isSelected = currentPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    id={`eq-preset-${preset.id}`}
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-semibold transition-all text-center truncate ${
                      isSelected
                        ? 'soundora-gradient-bg text-white shadow-md soundora-active-glow'
                        : 'bg-white/5 text-[#9E9E9E] hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 10-Band Sliders */}
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#83B3B3] block mb-4">
              Frequency Bands (-12dB to +12dB)
            </span>

            <div className="grid grid-cols-10 gap-1.5 sm:gap-3 py-2 items-end">
              {EQ_FREQUENCIES.map((freq, index) => {
                const gain = bandGains[index] || 0;
                return (
                  <div key={freq} className="flex flex-col items-center gap-2">
                    <span className="text-[10px] font-medium text-white/90">
                      {gain > 0 ? `+${gain}` : gain}
                    </span>

                    <div className="h-36 sm:h-44 flex items-center justify-center">
                      <input
                        type="range"
                        min="-12"
                        max="12"
                        step="1"
                        value={gain}
                        onChange={(e) => handleGainChange(index, Number(e.target.value))}
                        className="h-28 sm:h-36 w-1.5 cursor-pointer appearance-none rounded-full bg-white/15 accent-[#FF1744] [writing-mode:vertical-lr] [direction:rtl]"
                      />
                    </div>

                    <span className="text-[10px] font-semibold text-[#83B3B3]">
                      {formatFreqLabel(freq)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bass Boost Slider */}
          <div className="rounded-2xl bg-black/40 p-4 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Volume2 className="h-4 w-4 text-[#FF1744]" />
                Dynamic Bass Boost (Low-Shelf 80Hz)
              </div>
              <p className="text-xs text-[#9E9E9E]">
                Enhance deep sub-bass frequencies without distortion
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-60">
              <input
                id="bass-boost-slider"
                type="range"
                min="0"
                max="10"
                step="1"
                value={bassBoost}
                onChange={(e) => handleBassBoostChange(Number(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/15 accent-[#FF1744]"
              />
              <span className="text-xs font-bold text-[#FF1744] w-8 text-right">
                {bassBoost}/10
              </span>
            </div>
          </div>

          {/* Footer Action */}
          <div className="flex justify-end pt-2">
            <button
              onClick={() => setIsEqualizerOpen(false)}
              className="rounded-full soundora-gradient-bg px-6 py-2.5 text-xs font-bold text-white shadow-lg hover:opacity-90 transition-all"
            >
              Apply Equalizer
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
