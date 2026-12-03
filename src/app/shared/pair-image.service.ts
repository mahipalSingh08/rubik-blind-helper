import { Injectable } from '@angular/core';
import { AVAILABLE_PAIR_IMAGES } from './pair-images-manifest';

@Injectable({
  providedIn: 'root'
})
export class PairImageService {
  private readonly preloadedImages = new Map<string, HTMLImageElement>();
  private readonly loadedPairs = new Set<string>();
  private readonly failedPairs = new Set<string>();

  hasImage(pair: string): boolean {
    return AVAILABLE_PAIR_IMAGES.has(pair.toUpperCase());
  }

  getImageUrl(pair: string): string | null {
    const key = pair.toUpperCase();
    if (AVAILABLE_PAIR_IMAGES.has(key) && !this.failedPairs.has(key)) {
      return `pair-images/${key}.webp`;
    }
    return null;
  }

  isLoaded(pair: string): boolean {
    const key = pair.toUpperCase();
    if (this.loadedPairs.has(key)) {
      return true;
    }
    const img = this.preloadedImages.get(key);
    if (img && img.complete && img.naturalWidth > 0) {
      this.loadedPairs.add(key);
      return true;
    }
    return false;
  }

  markLoaded(pair: string): void {
    const key = pair.toUpperCase();
    if (this.hasImage(key)) {
      this.loadedPairs.add(key);
      this.failedPairs.delete(key);
    }
  }

  markFailed(pair: string): void {
    const key = pair.toUpperCase();
    this.failedPairs.add(key);
    this.loadedPairs.delete(key);
  }

  preload(pair: string): void {
    const key = pair.toUpperCase();
    if (!this.hasImage(key) || this.failedPairs.has(key) || this.preloadedImages.has(key)) {
      return;
    }

    const url = `pair-images/${key}.webp`;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      this.loadedPairs.add(key);
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    };
    img.onerror = () => {
      this.failedPairs.add(key);
      this.loadedPairs.delete(key);
    };
    img.src = url;
    this.preloadedImages.set(key, img);

    if (img.complete && img.naturalWidth > 0) {
      this.loadedPairs.add(key);
    }
  }

  preloadPairs(pairs: string[]): void {
    for (const pair of pairs) {
      this.preload(pair);
    }
  }
}
