import React, { useState } from 'react';
import { useSoundora } from './SoundoraPlayerContext';
import { Smartphone, X, Copy, Check, Terminal, FileCode, CheckCircle2, ShieldCheck, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const CapacitorGuideModal: React.FC = () => {
  const { isCapacitorModalOpen, setIsCapacitorModalOpen } = useSoundora();
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  if (!isCapacitorModalOpen) return null;

  const steps = [
    {
      title: '1. Install Capacitor Android Dependencies',
      command: 'npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/status-bar',
      note: 'Installs the native Capacitor runtime and Android bridge modules.',
    },
    {
      title: '2. Initialize Capacitor Configuration',
      command: 'npx cap init "Soundora" "com.soundora.music" --web-dir "dist"',
      note: 'Creates the configuration linking to the built web assets.',
    },
    {
      title: '3. Build the Production Bundle',
      command: 'npm run build',
      note: 'Compiles the React application into high-performance static files in dist/.',
    },
    {
      title: '4. Add Android Platform & Sync',
      command: 'npx cap add android && npx cap sync android',
      note: 'Generates the native Android project files inside the android/ directory.',
    },
    {
      title: '5. Open Android Studio & Build APK',
      command: 'npx cap open android',
      note: 'In Android Studio: Click Build > Build Bundle(s) / APK(s) > Build APK(s).',
    },
  ];

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
        <motion.div
          id="soundora-capacitor-guide-modal"
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.92, opacity: 0 }}
          className="relative w-full max-w-2xl rounded-3xl bg-[#1E1E1E] border border-white/10 p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl soundora-gradient-bg text-white shadow-lg">
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">
                  CapacitorJS Android APK Wrapping Guide
                </h2>
                <p className="text-xs text-[#9E9E9E]">
                  Export Soundora as a native Android .apk with background audio
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsCapacitorModalOpen(false)}
              className="p-1.5 rounded-full bg-white/5 text-[#9E9E9E] hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Quick Overview Card */}
          <div className="rounded-2xl bg-gradient-to-r from-[#FF1744]/15 to-[#E91E63]/10 p-4 border border-[#FF1744]/20 flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-[#FF1744] flex-shrink-0 mt-0.5" />
            <div className="text-xs text-white/90 space-y-1">
              <p className="font-semibold text-white">Capacitor Native Integration Ready:</p>
              <p className="text-[#9E9E9E]">
                Soundora supports the Media Session API, IndexedDB offline caching, responsive mobile touch targets, and dark theme status bars right out of the box.
              </p>
            </div>
          </div>

          {/* Steps List */}
          <div className="space-y-4">
            {steps.map((step, idx) => (
              <div key={idx} className="rounded-2xl bg-black/40 p-4 border border-white/5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    {step.title}
                  </span>
                  <button
                    onClick={() => handleCopy(step.command, idx)}
                    className="flex items-center gap-1 text-[11px] text-[#FF1744] hover:underline"
                  >
                    {copiedIndex === idx ? (
                      <>
                        <Check className="h-3 w-3" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy Command
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-[#121212] px-3.5 py-2 font-mono text-xs text-emerald-400 overflow-x-auto">
                  <code>{step.command}</code>
                </div>

                <p className="text-[11px] text-[#9E9E9E]">
                  {step.note}
                </p>
              </div>
            ))}
          </div>

          {/* Android Permissions Note */}
          <div className="rounded-2xl bg-white/5 p-4 border border-white/5 text-xs text-[#9E9E9E] space-y-2">
            <p className="font-semibold text-white flex items-center gap-1.5">
              <Terminal className="h-4 w-4 text-[#FF1744]" />
              Android Background Audio Permissions (AndroidManifest.xml)
            </p>
            <pre className="rounded-xl bg-black/60 p-2.5 font-mono text-[11px] text-white/80 overflow-x-auto">
{`<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.WAKE_LOCK" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />`}
            </pre>
          </div>

          {/* Footer */}
          <div className="flex justify-end pt-2">
            <button
              onClick={() => setIsCapacitorModalOpen(false)}
              className="rounded-full soundora-gradient-bg px-6 py-2.5 text-xs font-bold text-white shadow-lg hover:opacity-90"
            >
              Close Guide
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
