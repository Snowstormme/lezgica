'use client';

import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type { ContentStatus } from '@/features/shared/types';
import {
  AUDIO_UPDATED_EVENT,
  getRecordedAudioClip,
} from '@/features/audio/native-audio-store';
import { cn } from '@/lib/utils';

interface AudioPlayerButtonProps {
  textLez: string;
  transcriptionRu?: string | null;
  audioPath?: string | null;
  audioStatus?: ContentStatus;
  size?: 'sm' | 'md';
}

export function AudioPlayerButton({
  textLez,
  audioPath,
  audioStatus = 'draft',
  size = 'sm',
}: AudioPlayerButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [localDataUrl, setLocalDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const syncLocal = () => {
      void getRecordedAudioClip(textLez).then((clip) => {
        if (mounted) setLocalDataUrl(clip?.dataUrl ?? null);
      });
    };
    syncLocal();
    window.addEventListener(AUDIO_UPDATED_EVENT, syncLocal);
    return () => {
      mounted = false;
      window.removeEventListener(AUDIO_UPDATED_EVENT, syncLocal);
    };
  }, [textLez]);

  const hasPublishedRemoteAudio =
    Boolean(audioPath) && audioStatus === 'published';
  const hasAnyAudio = hasPublishedRemoteAudio || Boolean(localDataUrl);

  // Hide audio controls until a verified native or studio recording exists
  if (!hasAnyAudio) {
    return null;
  }

  function resolveAudioSrc(): string | null {
    if (localDataUrl) return localDataUrl;
    if (!audioPath) return null;
    if (audioPath.startsWith('http') || audioPath.startsWith('/')) {
      return audioPath;
    }
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    return `${supabaseUrl}/storage/v1/object/public/audio/${audioPath}`;
  }

  function handlePlay() {
    const src = resolveAudioSrc();
    if (isPlaying || !src) return;

    try {
      setIsPlaying(true);
      const audio = new Audio(src);
      audio.onended = () => setIsPlaying(false);
      audio.onerror = () => setIsPlaying(false);
      void audio.play();
    } catch {
      setIsPlaying(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handlePlay}
      title="Прослушать запись носителя языка"
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-secondary font-semibold text-foreground transition-colors hover:bg-secondary/80',
        size === 'sm' ? 'h-8 px-2.5 text-xs' : 'h-9 px-3 text-xs',
        isPlaying && 'border-primary bg-primary text-[#F8FAFC]'
      )}
    >
      {isPlaying ? (
        <VolumeX className="h-3.5 w-3.5" />
      ) : (
        <Volume2 className="h-3.5 w-3.5" />
      )}
      <span>{isPlaying ? 'Звучит...' : 'Слушать'}</span>
    </button>
  );
}
