import { useState, useEffect, useCallback } from 'react';

export interface LocalRecordingBackup {
  encounterId: string;
  patientId: string;
  patientName: string;
  timestamp: string;
  audioChunksCount: number;
}

const DB_NAME = 'aci_sambhasya_offline_backup';
const DB_VERSION = 1;
const STORE_NAME = 'recording_sessions';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB not supported'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'encounterId' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function useLocalRecordingBackup() {
  const [unfinishedBackup, setUnfinishedBackup] = useState<LocalRecordingBackup | null>(null);

  // Check for existing unfinished recording on initial mount
  const checkForBackup = useCallback(async () => {
    try {
      const db = await openDatabase();
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const records = request.result;
        if (records && records.length > 0) {
          // Sort newest first
          const latest = records[records.length - 1];
          setUnfinishedBackup({
            encounterId: latest.encounterId,
            patientId: latest.patientId,
            patientName: latest.patientName,
            timestamp: latest.timestamp,
            audioChunksCount: latest.chunks?.length || 0,
          });
        } else {
          setUnfinishedBackup(null);
        }
      };
    } catch {
      // Non-blocking fallback for restricted environments
      setUnfinishedBackup(null);
    }
  }, []);

  useEffect(() => {
    checkForBackup();
  }, [checkForBackup]);

  // Save an audio chunk incrementally
  const saveChunk = useCallback(
    async (encounterId: string, patientId: string, patientName: string, chunk: Blob) => {
      try {
        const db = await openDatabase();
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);

        const getRequest = store.get(encounterId);
        getRequest.onsuccess = () => {
          const existing = getRequest.result || {
            encounterId,
            patientId,
            patientName,
            timestamp: new Date().toISOString(),
            chunks: [],
          };

          existing.chunks.push(chunk);
          store.put(existing);
        };
      } catch (err) {
        console.warn('Local audio chunk backup warning:', err);
      }
    },
    []
  );

  // Discard a specific backup
  const discardBackup = useCallback(async (encounterId: string) => {
    try {
      const db = await openDatabase();
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(encounterId);
      setUnfinishedBackup(null);
    } catch (err) {
      console.warn('Failed to delete backup:', err);
      setUnfinishedBackup(null);
    }
  }, []);

  return {
    unfinishedBackup,
    checkForBackup,
    saveChunk,
    discardBackup,
  };
}
