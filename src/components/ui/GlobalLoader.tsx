import React from 'react';
import { Activity } from 'lucide-react';

interface GlobalLoaderProps {
  message?: string;
}

export const GlobalLoader: React.FC<GlobalLoaderProps> = ({ message = 'Loading market data...' }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] h-full w-full py-20">
      <div className="relative flex items-center justify-center">
        {/* Ambient Glow */}
        <div className="absolute w-32 h-32 bg-[var(--color-primary)]/20 rounded-full blur-3xl animate-pulse" />
        
        {/* Outer glowing rings */}
        <div className="absolute w-20 h-20 border-[3px] border-t-[var(--color-primary)] border-r-[var(--color-primary)]/30 border-b-transparent border-l-transparent rounded-full animate-spin" style={{ animationDuration: '1.2s' }}></div>
        <div className="absolute w-14 h-14 border-[3px] border-b-[var(--color-success)] border-l-[var(--color-success)]/30 border-t-transparent border-r-transparent rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }}></div>
        
        {/* Center Icon */}
        <div className="w-8 h-8 bg-[var(--bg-secondary)] rounded-full flex items-center justify-center shadow-lg border border-[var(--border-color)] z-10 relative backdrop-blur-md">
          <Activity size={16} className="text-[var(--text-color)] opacity-80" />
        </div>
      </div>
      
      {/* Loading Text */}
      <div className="mt-8 flex flex-col items-center z-10 relative">
        <h3 className="text-lg font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-success)] tracking-tight">
          {message}
        </h3>
        <p className="text-sm font-semibold text-[var(--text-secondary)] mt-1.5 opacity-60 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-secondary)] animate-ping" />
          Syncing latest prices
        </p>
      </div>
    </div>
  );
};
