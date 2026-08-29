import { EqualizerPreset } from '../types';

export const EQ_FREQUENCIES = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];

export const EQ_PRESETS: EqualizerPreset[] = [
  { id: 'flat', name: 'Flat', gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'bass_boost', name: 'Bass Boost', gains: [8, 7, 5, 3, 1, 0, 0, 0, 0, 0] },
  { id: 'rock', name: 'Rock', gains: [5, 3, 2, -1, -2, 1, 3, 4, 5, 5] },
  { id: 'pop', name: 'Pop', gains: [-1, 1, 3, 4, 3, 0, -1, 1, 3, 4] },
  { id: 'jazz', name: 'Jazz', gains: [3, 2, 0, 2, -1, -1, 0, 2, 3, 4] },
  { id: 'classical', name: 'Classical', gains: [4, 3, 2, 2, -1, -1, 0, 2, 3, 4] },
  { id: 'acoustic', name: 'Acoustic', gains: [3, 2, 1, 2, 3, 2, 3, 3, 2, 1] },
  { id: 'electronic', name: 'Electronic', gains: [6, 5, 2, 0, -2, 2, 1, 3, 5, 6] },
  { id: 'vocal_boost', name: 'Vocal Boost', gains: [-2, -2, -1, 1, 4, 5, 4, 2, 0, -1] },
];

class AudioEngine {
  private ctx: AudioContext | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private filters: BiquadFilterNode[] = [];
  private bassFilter: BiquadFilterNode | null = null;
  private analyser: AnalyserNode | null = null;
  private gainNode: GainNode | null = null;
  private isConnected = false;
  private currentPresetId = 'flat';
  private customGains: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  private bassBoostLevel = 0; // 0 to 10

  init(audioElement: HTMLAudioElement) {
    if (this.isConnected) return;

    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtxClass) return;

      this.ctx = new AudioCtxClass();
      
      // Create source
      this.source = this.ctx.createMediaElementSource(audioElement);
      
      // Create Analyser
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.8;

      // Create Gain
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = 1.0;

      // Create Bass Boost filter (lowshelf at 80Hz)
      this.bassFilter = this.ctx.createBiquadFilter();
      this.bassFilter.type = 'lowshelf';
      this.bassFilter.frequency.value = 80;
      this.bassFilter.gain.value = 0;

      // Create 10 band filters
      this.filters = EQ_FREQUENCIES.map((freq, index) => {
        const filter = this.ctx!.createBiquadFilter();
        if (index === 0) {
          filter.type = 'lowshelf';
        } else if (index === EQ_FREQUENCIES.length - 1) {
          filter.type = 'highshelf';
        } else {
          filter.type = 'peaking';
          filter.Q.value = 1.4;
        }
        filter.frequency.value = freq;
        filter.gain.value = 0;
        return filter;
      });

      // Chain: Source -> BassFilter -> Filter 0 -> Filter 1 ... -> Gain -> Analyser -> Destination
      let lastNode: AudioNode = this.source;
      
      lastNode.connect(this.bassFilter);
      lastNode = this.bassFilter;

      for (const filter of this.filters) {
        lastNode.connect(filter);
        lastNode = filter;
      }

      lastNode.connect(this.gainNode);
      this.gainNode.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.isConnected = true;
    } catch (e) {
      console.warn('Web Audio API Equalizer initialization fallback:', e);
    }
  }

  async resumeContext() {
    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch (err) {
        console.warn('AudioContext resume failed:', err);
      }
    }
  }

  setPreset(presetId: string) {
    const preset = EQ_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    this.currentPresetId = presetId;
    this.customGains = [...preset.gains];

    this.filters.forEach((filter, index) => {
      const targetGain = preset.gains[index] || 0;
      filter.gain.setTargetAtTime(targetGain, this.ctx?.currentTime || 0, 0.05);
    });
  }

  setBandGain(index: number, gainValue: number) {
    if (index >= 0 && index < this.filters.length) {
      this.customGains[index] = gainValue;
      this.currentPresetId = 'custom';
      this.filters[index].gain.setTargetAtTime(gainValue, this.ctx?.currentTime || 0, 0.05);
    }
  }

  setBassBoost(level: number) {
    this.bassBoostLevel = level;
    if (this.bassFilter && this.ctx) {
      // Map 0-10 level to 0dB - 12dB boost
      const gainDb = (level / 10) * 12;
      this.bassFilter.gain.setTargetAtTime(gainDb, this.ctx.currentTime, 0.05);
    }
  }

  getBassBoost(): number {
    return this.bassBoostLevel;
  }

  getCurrentPreset(): string {
    return this.currentPresetId;
  }

  getGains(): number[] {
    return [...this.customGains];
  }

  getFrequencyData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(16);
    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(dataArray);
    return dataArray;
  }
}

export const audioEngine = new AudioEngine();
