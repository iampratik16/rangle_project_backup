import React, { createContext, useContext, useRef, useState, useCallback } from 'react';

interface PlayerCtx {
  audioRef: React.RefObject<HTMLAudioElement | null>;
  currentTime: number;
  duration: number;          // ← in state, not read from ref at render
  isPlaying: boolean;
  seekTo: (sec: number) => void;
  setPlaying: (v: boolean) => void;
  setCurrentTime: (v: number) => void;
  setDuration: (v: number) => void;
}

const Ctx = createContext<PlayerCtx | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setPlaying] = useState(false);

  const seekTo = useCallback((sec: number) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = sec;
    el.play().then(() => setPlaying(true)).catch(() => {});
  }, []);

  return (
    <Ctx.Provider value={{
      audioRef, currentTime, duration, isPlaying,
      seekTo, setPlaying, setCurrentTime, setDuration,
    }}>
      {children}
    </Ctx.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('usePlayer must be inside PlayerProvider');
  return ctx;
}
