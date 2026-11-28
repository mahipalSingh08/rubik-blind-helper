import { Injectable } from '@angular/core';
import { AVAILABLE_PAIR_IMAGES } from './pair-images-manifest';

const DB_NAME = 'bld_pair_images_db';
const STORE_NAME = 'custom_images';

@Injectable({
  providedIn: 'root'
})
export class PairImageService {
  private customImages = new Map<string, string>();
  private dbPromise: Promise<IDBDatabase> | null = null;
  private loaded = false;

  constructor() {
    this.loadAllCustomImages();
  }

  private openDb(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return this.dbPromise;
  }

  private async loadAllCustomImages(): Promise<void> {
    if (this.loaded) return;
    try {
      const db = await this.openDb();
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const keysReq = store.getAllKeys();
      const valsReq = store.getAll();
      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => {
          const keys = keysReq.result as string[];
          const vals = valsReq.result as string[];
          for (let i = 0; i < keys.length; i++) {
            if (typeof vals[i] === 'string') {
              this.customImages.set(keys[i], vals[i]);
            }
          }
          this.loaded = true;
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // Ignore IndexedDB unavailability (e.g. unit tests / private browsing)
    }
  }

  hasCustomImage(pair: string): boolean {
    return this.customImages.has(pair.toUpperCase());
  }

  hasDefaultImage(pair: string): boolean {
    return AVAILABLE_PAIR_IMAGES.has(pair.toUpperCase());
  }

  getImageUrl(pair: string): string | null {
    const key = pair.toUpperCase();
    const custom = this.customImages.get(key);
    if (custom) return custom;
    if (AVAILABLE_PAIR_IMAGES.has(key)) {
      return `pair-images/${key}.webp`;
    }
    return null;
  }

  async saveCustomImage(pair: string, file: File): Promise<string> {
    const key = pair.toUpperCase();
    const dataUrl = await this.resizeToWebpDataUrl(file, 240);
    this.customImages.set(key, dataUrl);
    try {
      const db = await this.openDb();
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(dataUrl, key);
    } catch {
      // Keep in-memory copy even if persistence fails
    }
    return dataUrl;
  }

  async removeCustomImage(pair: string): Promise<void> {
    const key = pair.toUpperCase();
    this.customImages.delete(key);
    try {
      const db = await this.openDb();
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
    } catch {
      // Ignore
    }
  }

  private resizeToWebpDataUrl(file: File, maxSize: number): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(String(reader.result));
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          const webp = canvas.toDataURL('image/webp', 0.82);
          resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }
}
