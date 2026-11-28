import { Injectable } from '@angular/core';
import { AVAILABLE_PAIR_IMAGES } from './pair-images-manifest';

@Injectable({
  providedIn: 'root'
})
export class PairImageService {
  hasImage(pair: string): boolean {
    return AVAILABLE_PAIR_IMAGES.has(pair.toUpperCase());
  }

  getImageUrl(pair: string): string | null {
    const key = pair.toUpperCase();
    if (AVAILABLE_PAIR_IMAGES.has(key)) {
      return `pair-images/${key}.webp`;
    }
    return null;
  }
}
