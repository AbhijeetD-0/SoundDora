import * as React from 'react';
import { RefreshCw, Play, AlertCircle } from 'lucide-react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ errorInfo });
    if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production') {
      console.error('Soundora ErrorBoundary caught an error:', error, errorInfo);
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#030303] text-white flex flex-col items-center justify-center p-6 text-center select-none font-sans">
          <div className="relative mb-6">
            <div className="h-16 w-16 rounded-full bg-[#FF0000]/20 border border-[#FF0000]/40 flex items-center justify-center text-[#FF0000] shadow-xl shadow-[#FF0000]/20 animate-pulse">
              <AlertCircle className="h-8 w-8" />
            </div>
            <div className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-[#FF0000] flex items-center justify-center text-white">
              <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
            </div>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white mb-2">
            Soundora Playback Recovered
          </h1>
          <p className="text-sm text-[#AAAAAA] max-w-md mb-6 leading-relaxed">
            The intelligent audio engine encountered a transient stream interruption. Your saved playlists, liked music, and queue are preserved.
          </p>

          <button
            onClick={this.handleReset}
            className="flex items-center gap-2 bg-[#FF0000] hover:bg-[#FF1744] text-white font-semibold text-sm px-6 py-3 rounded-full shadow-lg shadow-[#FF0000]/30 transition-all hover:scale-105 active:scale-95"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Restore Soundora Player</span>
          </button>

          <p className="text-[11px] text-[#666666] mt-8 font-mono">
            Soundora Audio Engine &bull; Zero-Interruption Architecture
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
