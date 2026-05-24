import { LyricLine } from '../store/usePlayerStore';

export interface CachedLyrics {
  saavnId: string;
  lines: LyricLine[];
  plain: string | null;
  isSynced: boolean;
  timestamp: number;
  version?: number;
}

const DB_NAME = 'music-player-lyrics-cache';
const DB_VERSION = 1;
const STORE_NAME = 'lyrics';

const getDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('IndexedDB is only available in the browser'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'saavnId' });
      }
    };
  });
};

export const lyricsCache = {
  async get(saavnId: string): Promise<CachedLyrics | null> {
    if (typeof window === 'undefined') return null;
    try {
      const db = await getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(saavnId);
        
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      console.warn('Lyrics IndexedDB cache fetch failed:', e);
      return null;
    }
  },

  async set(saavnId: string, data: Omit<CachedLyrics, 'saavnId' | 'timestamp'>): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      const db = await getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        
        const record: CachedLyrics = {
          saavnId,
          ...data,
          timestamp: Date.now()
        };
        
        const request = store.put(record);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      console.warn('Failed to cache lyrics in IndexedDB:', e);
    }
  }
};
