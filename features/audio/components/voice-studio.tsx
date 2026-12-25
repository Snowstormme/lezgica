'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@/lib/i18n/routing';
import {
  CheckCircle2,
  Download,
  Mic,
  Play,
  Search,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  deleteRecordedAudioClip,
  importRecordedAudioPack,
  listRecordedAudioClips,
  normalizeAudioKey,
  saveRecordedAudioClip,
  type NativeAudioClip,
} from '@/features/audio/native-audio-store';
import { cn } from '@/lib/utils';

export interface StudioWordItem {
  slug: string;
  lemma_lez: string;
  translation_ru: string;
  transcription_ru: string | null;
  part_of_speech: string | null;
  image_path: string | null;
  in_course: boolean;
}

type StudioFilter =
  | 'course'
  | 'unrecorded'
  | 'recorded'
  | 'body'
  | 'animal'
  | 'verb'
  | 'all';

const FILTERS: Array<{ id: StudioFilter; label: string }> = [
  { id: 'course', label: 'Слова курса' },
  { id: 'unrecorded', label: 'Без записи' },
  { id: 'recorded', label: 'Озвученные' },
  { id: 'body', label: 'Тело и органы' },
  { id: 'animal', label: 'Животные' },
  { id: 'verb', label: 'Глаголы' },
  { id: 'all', label: 'Все слова' },
];

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Failed to encode audio'));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export function VoiceStudio({ words: initialWords = [] }: { words?: StudioWordItem[] }) {
  const [words, setWords] = useState<StudioWordItem[]>(initialWords);
  const [isLoadingWords, setIsLoadingWords] = useState(initialWords.length === 0);
  const [filter, setFilter] = useState<StudioFilter>('course');
  const [query, setQuery] = useState('');
  const [clipsByKey, setClipsByKey] = useState<Map<string, NativeAudioClip>>(
    new Map()
  );
  const [recordingSlug, setRecordingSlug] = useState<string | null>(null);
  const [playingSlug, setPlayingSlug] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(50);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function refreshClips() {
    const all = await listRecordedAudioClips();
    const next = new Map<string, NativeAudioClip>();
    for (const c of all) next.set(c.key, c);
    setClipsByKey(next);
  }

  useEffect(() => {
    if (initialWords.length === 0) {
      fetch('/data/studio-words.json')
        .then((r) => r.json())
        .then((data: StudioWordItem[]) => setWords(data))
        .catch(() => setErrorMsg('Не удалось загрузить список слов.'))
        .finally(() => setIsLoadingWords(false));
    }
    void refreshClips();
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [initialWords.length]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return words.filter((w) => {
      const key = normalizeAudioKey(w.lemma_lez);
      const hasClip = clipsByKey.has(key);
      if (filter === 'course' && !w.in_course) return false;
      if (filter === 'unrecorded' && hasClip) return false;
      if (filter === 'recorded' && !hasClip) return false;
      if (filter === 'body' && w.part_of_speech !== 'body') return false;
      if (filter === 'animal' && w.part_of_speech !== 'animal') return false;
      if (filter === 'verb' && w.part_of_speech !== 'verb') return false;
      if (!q) return true;
      return (
        w.lemma_lez.toLowerCase().includes(q) ||
        w.translation_ru.toLowerCase().includes(q)
      );
    });
  }, [words, filter, query, clipsByKey]);

  async function startRecording(word: StudioWordItem) {
    setErrorMsg(null);
    setStatusMsg(null);
    if (recordingSlug) {
      stopRecording();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
      ];
      const mimeType =
        preferredTypes.find(
          (t) =>
            typeof MediaRecorder !== 'undefined' &&
            MediaRecorder.isTypeSupported(t)
        ) ?? '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        const actualType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: actualType });
        if (blob.size > 0) {
          const dataUrl = await blobToDataUrl(blob);
          await saveRecordedAudioClip({
            key: normalizeAudioKey(word.lemma_lez),
            slug: word.slug,
            textLez: word.lemma_lez,
            mimeType: actualType,
            dataUrl,
            recordedAt: new Date().toISOString(),
          });
          await refreshClips();
          setStatusMsg(`Сохранено: «${word.lemma_lez}»`);
        }
        setRecordingSlug(null);
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecordingSlug(word.slug);
    } catch {
      setErrorMsg(
        'Не удалось получить доступ к микрофону. Проверьте разрешение в браузере.'
      );
      setRecordingSlug(null);
    }
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  }

  function playClip(word: StudioWordItem) {
    const clip = clipsByKey.get(normalizeAudioKey(word.lemma_lez));
    if (!clip) return;
    setPlayingSlug(word.slug);
    const audio = new Audio(clip.dataUrl);
    audio.onended = () => setPlayingSlug(null);
    audio.onerror = () => setPlayingSlug(null);
    void audio.play();
  }

  async function removeClip(word: StudioWordItem) {
    await deleteRecordedAudioClip(word.lemma_lez);
    await refreshClips();
  }

  async function handleExport() {
    const all = await listRecordedAudioClips();
    const payload = {
      schema: 'lezgica-native-audio-pack-v1',
      exportedAt: new Date().toISOString(),
      count: all.length,
      clips: all,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lezgica-audio-pack-${all.length}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { clips?: NativeAudioClip[] };
      const count = await importRecordedAudioPack(parsed.clips ?? []);
      await refreshClips();
      setStatusMsg(`Импортировано записей: ${count}`);
    } catch {
      setErrorMsg('Не удалось прочитать файл пакета озвучки.');
    } finally {
      e.target.value = '';
    }
  }

  const courseWordsTotal = useMemo(
    () => words.filter((w) => w.in_course).length,
    [words]
  );

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 pb-16">
      {/* Studio Header */}
      <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Link
                href="/dictionary"
                className="rounded-lg border border-border bg-secondary px-2.5 py-1 text-xs font-bold text-foreground hover:bg-secondary/80"
              >
                ← В словарь
              </Link>
              <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-extrabold text-primary">
                Студия носителей
              </span>
            </div>
            <h1 className="pt-1 text-xl font-black tracking-tight text-foreground sm:text-2xl">
              Студия живой озвучки
            </h1>
            <p className="max-w-lg text-xs leading-relaxed text-muted-foreground">
              Записывайте произношение прямо с микрофона: кнопка «Слушать» сразу появится в словаре, уроках, историях и повторе. Пакет записей можно выгрузить одним файлом.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-secondary/60 px-4 py-2.5 text-center">
            <div className="text-xl font-black text-primary">
              {clipsByKey.size}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              озвучено слов ({courseWordsTotal} в курсе)
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3.5">
          <button
            type="button"
            disabled={clipsByKey.size === 0}
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-3 py-2 text-xs font-bold text-foreground transition-colors hover:bg-secondary/80 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Экспорт записей ({clipsByKey.size})</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-3 py-2 text-xs font-bold text-foreground transition-colors hover:bg-secondary/80"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Импорт пакета (.json)</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>

        {errorMsg && (
          <p className="mt-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-500">
            {errorMsg}
          </p>
        )}
        {statusMsg && (
          <p className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-500">
            {statusMsg}
          </p>
        )}
      </div>

      {/* Search & Filters */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleLimit(50);
            }}
            placeholder="Найти лезгинское слово или перевод..."
            className="h-11 w-full rounded-2xl border border-border bg-card pl-10 pr-4 text-sm font-medium text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFilter(f.id);
                setVisibleLimit(50);
              }}
              className={cn(
                'rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors',
                filter === f.id
                  ? 'border-primary bg-primary text-white'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Words List */}
      <div className="overflow-hidden rounded-3xl border border-border bg-card divide-y divide-border/60">
        {filtered.slice(0, visibleLimit).map((w) => {
          const clip = clipsByKey.get(normalizeAudioKey(w.lemma_lez));
          const isRec = recordingSlug === w.slug;
          const isPlay = playingSlug === w.slug;

          return (
            <div
              key={w.slug}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                {w.image_path && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={w.image_path}
                    alt={w.translation_ru}
                    loading="lazy"
                    className="h-10 w-10 shrink-0 rounded-xl bg-[#12203B] object-cover"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-extrabold text-foreground">
                      {w.lemma_lez}
                    </span>
                    {w.transcription_ru && (
                      <span className="text-xs text-muted-foreground">
                        [{w.transcription_ru}]
                      </span>
                    )}
                    {clip && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    )}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {w.translation_ru}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {clip && (
                  <>
                    <button
                      type="button"
                      onClick={() => playClip(w)}
                      title="Прослушать запись"
                      className={cn(
                        'inline-flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-bold transition-colors',
                        isPlay
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-border bg-secondary text-foreground hover:bg-secondary/80'
                      )}
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Слушать</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void removeClip(w)}
                      title="Удалить запись"
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:border-rose-500/50 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() =>
                    isRec ? stopRecording() : void startRecording(w)
                  }
                  className={cn(
                    'inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold transition-all',
                    isRec
                      ? 'animate-pulse border-rose-600 bg-rose-500 text-white'
                      : 'border-primary/40 bg-primary/10 text-primary hover:bg-primary hover:text-white'
                  )}
                >
                  {isRec ? (
                    <>
                      <Square className="h-3.5 w-3.5" />
                      <span>Стоп</span>
                    </>
                  ) : (
                    <>
                      <Mic className="h-3.5 w-3.5" />
                      <span>{clip ? 'Перезаписать' : 'Записать'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}

        {isLoadingWords && (
          <div className="p-8 text-center text-xs font-semibold text-muted-foreground">
            Загрузка словаря студии...
          </div>
        )}

        {!isLoadingWords && filtered.length === 0 && (
          <div className="p-8 text-center text-xs font-semibold text-muted-foreground">
            По выбранному фильтру слов не найдено.
          </div>
        )}
      </div>

      {filtered.length > visibleLimit && (
        <button
          type="button"
          onClick={() => setVisibleLimit((n) => n + 50)}
          className="w-full rounded-2xl border border-border bg-card py-3 text-xs font-extrabold text-foreground hover:bg-secondary"
        >
          Показать ещё ({filtered.length - visibleLimit})
        </button>
      )}
    </div>
  );
}
