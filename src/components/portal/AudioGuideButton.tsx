"use client";

import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, Square, Volume2 } from "lucide-react";

interface AudioGuideButtonProps {
  text: string;
  title: string;
}

export default function AudioGuideButton({ text, title }: AudioGuideButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const frame = window.requestAnimationFrame(() => setIsSupported(true));
      return () => {
        window.cancelAnimationFrame(frame);
        window.speechSynthesis.cancel();
      };
    }
  }, []);

  const stripHtml = (input: string) => input.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

  const handlePlay = () => {
    if (!isSupported) return;

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      setIsPaused(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${title}. ${stripHtml(text)}`);
    utterance.lang = "tr-TR";
    utterance.rate = 0.95;

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };
    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    if (!isSupported || !isPlaying) return;
    window.speechSynthesis.pause();
    setIsPlaying(false);
    setIsPaused(true);
  };

  const handleStop = () => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  if (!isSupported) return null;

  return (
    <div className="inline-flex items-center space-x-2 bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 px-2.5 py-1.5">
      <span className="text-[10px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-300 flex items-center space-x-1">
        <Volume2 className={`h-3.5 w-3.5 ${isPlaying ? "animate-pulse" : ""}`} />
        <span className="hidden sm:inline">Sesli Rehber</span>
      </span>

      <div className="flex items-center space-x-1">
        {isPlaying ? (
          <button
            type="button"
            onClick={handlePause}
            className="p-1.5 bg-black dark:bg-white text-white dark:text-black hover:opacity-85 transition-opacity cursor-pointer"
            title="Duraklat"
            aria-label="Duraklat"
          >
            <Pause className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handlePlay}
            className="p-1.5 bg-black dark:bg-white text-white dark:text-black hover:opacity-85 transition-opacity cursor-pointer"
            title="Dinle"
            aria-label="Dinle"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
          </button>
        )}

        {(isPlaying || isPaused) && (
          <button
            type="button"
            onClick={handleStop}
            className="p-1.5 border border-black dark:border-white text-black dark:text-white hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            title="Durdur"
            aria-label="Durdur"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
          </button>
        )}
      </div>
    </div>
  );
}
