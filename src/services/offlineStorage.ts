import { Track } from '../types';

const DB_NAME = 'soundora_offline_db';
const DB_VERSION = 1;
const STORE_TRACKS = 'tracks';
const STORE_AUDIO = 'audio_blobs';

class OfflineStorageService {
  private db: IDBDatabase | null = null;
  private isInitializing = false;
  private initPromise: Promise<IDBDatabase> | null = null;

  async getDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise<IDBDatabase>((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB is not supported in this environment.'));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_TRACKS)) {
          db.createObjectStore(STORE_TRACKS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_AUDIO)) {
          db.createObjectStore(STORE_AUDIO, { keyPath: 'id' });
        }
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });

    return this.initPromise;
  }

  async saveTrackForOffline(track: Track, audioBlob: Blob): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_TRACKS, STORE_AUDIO], 'readwrite');
      
      const trackStore = transaction.objectStore(STORE_TRACKS);
      const audioStore = transaction.objectStore(STORE_AUDIO);

      const trackCopy: Track = {
        ...track,
        isOffline: true,
        addedAt: Date.now(),
      };

      trackStore.put(trackCopy);
      audioStore.put({ id: track.id, blob: audioBlob, mimeType: audioBlob.type || 'audio/mp4', savedAt: Date.now() });

      transaction.oncomplete = () => {
        resolve();
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };
    });
  }

  async isTrackOffline(trackId: string): Promise<boolean> {
    try {
      const db = await this.getDB();
      return new Promise((resolve) => {
        const transaction = db.transaction(STORE_TRACKS, 'readonly');
        const store = transaction.objectStore(STORE_TRACKS);
        const request = store.get(trackId);
        request.onsuccess = () => {
          resolve(!!request.result);
        };
        request.onerror = () => {
          resolve(false);
        };
      });
    } catch {
      return false;
    }
  }

  async getOfflineAudioBlobUrl(trackId: string): Promise<string | null> {
    try {
      const db = await this.getDB();
      return new Promise((resolve) => {
        const transaction = db.transaction(STORE_AUDIO, 'readonly');
        const store = transaction.objectStore(STORE_AUDIO);
        const request = store.get(trackId);
        request.onsuccess = () => {
          if (request.result && request.result.blob) {
            const blobUrl = URL.createObjectURL(request.result.blob);
            resolve(blobUrl);
          } else {
            resolve(null);
          }
        };
        request.onerror = () => {
          resolve(null);
        };
      });
    } catch {
      return null;
    }
  }

  async getAllOfflineTracks(): Promise<Track[]> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_TRACKS, 'readonly');
        const store = transaction.objectStore(STORE_TRACKS);
        const request = store.getAll();
        request.onsuccess = () => {
          const tracks: Track[] = (request.result || []).map((t: Track) => ({
            ...t,
            isOffline: true,
          }));
          resolve(tracks);
        };
        request.onerror = () => {
          reject(request.error);
        };
      });
    } catch {
      return [];
    }
  }

  async removeOfflineTrack(trackId: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_TRACKS, STORE_AUDIO], 'readwrite');
      const trackStore = transaction.objectStore(STORE_TRACKS);
      const audioStore = transaction.objectStore(STORE_AUDIO);

      trackStore.delete(trackId);
      audioStore.delete(trackId);

      transaction.oncomplete = () => {
        resolve();
      };
      transaction.onerror = () => {
        reject(transaction.error);
      };
    });
  }

  async getStorageUsage(): Promise<{ usedBytes: number; trackCount: number; formattedSize: string }> {
    const tracks = await this.getAllOfflineTracks();
    if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
      try {
        const estimate = await navigator.storage.estimate();
        const used = estimate.usage || 0;
        return {
          usedBytes: used,
          trackCount: tracks.length,
          formattedSize: this.formatBytes(used),
        };
      } catch {
        // Fallback
      }
    }

    // Rough fallback estimation (~4MB per track)
    const estimated = tracks.length * 4.2 * 1024 * 1024;
    return {
      usedBytes: estimated,
      trackCount: tracks.length,
      formattedSize: this.formatBytes(estimated),
    };
  }

  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 MB';
    const mb = bytes / (1024 * 1024);
    if (mb < 1000) return `${mb.toFixed(1)} MB`;
    return `${(mb / 1024).toFixed(2)} GB`;
  }
}

export const offlineStorage = new OfflineStorageService();
