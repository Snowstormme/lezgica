'use client';

export interface NativeAudioClip {
  key: string;
  slug?: string;
  textLez: string;
  mimeType: string;
  dataUrl: string;
  recordedAt: string;
}

const DB_NAME = 'lezgica_native_audio_v1';
const STORE_NAME = 'clips';
const DB_VERSION = 1;
export const AUDIO_UPDATED_EVENT = 'lezgica-audio-updated';

export function normalizeAudioKey(textLez: string): string {
  return textLez
    .trim()
    .toLowerCase()
    .replace(/[ӏ|1lI]/g, 'Ӏ')
    .replace(/[«»"“”„()[\]{}.,!?;:]+/g, '')
    .replace(/\s+/g, ' ');
}

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open error'));
  });
}

export async function getRecordedAudioClip(
  textLez: string
): Promise<NativeAudioClip | null> {
  try {
    const db = await openAudioDb();
    const key = normalizeAudioKey(textLez);
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve((req.result as NativeAudioClip | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function listRecordedAudioClips(): Promise<NativeAudioClip[]> {
  try {
    const db = await openAudioDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as NativeAudioClip[]) ?? []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveRecordedAudioClip(
  clip: NativeAudioClip
): Promise<void> {
  const db = await openAudioDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(clip);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUDIO_UPDATED_EVENT));
  }
}

export async function deleteRecordedAudioClip(textLez: string): Promise<void> {
  const db = await openAudioDb();
  const key = normalizeAudioKey(textLez);
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUDIO_UPDATED_EVENT));
  }
}

export async function importRecordedAudioPack(
  clips: NativeAudioClip[]
): Promise<number> {
  const db = await openAudioDb();
  let count = 0;
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    for (const clip of clips) {
      if (clip && typeof clip.key === 'string' && typeof clip.dataUrl === 'string') {
        store.put(clip);
        count++;
      }
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUDIO_UPDATED_EVENT));
  }
  return count;
}
