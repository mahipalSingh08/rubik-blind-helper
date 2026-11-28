import { Injectable } from '@angular/core';
import { LETTER_PAIR_DICTIONARY } from './letter-pair-dictionary';

@Injectable({
  providedIn: 'root'
})
export class DictionaryService {
  /** Returns true when the dictionary has a curated word for this pair. */
  hasDefaultWord(pair: string): boolean {
    return !!LETTER_PAIR_DICTIONARY[pair.toUpperCase()];
  }

  /** Returns the curated word for this pair, or falls back to the pair letters (e.g. 'ZQ'). */
  getWord(pair: string): string {
    const key = pair.toUpperCase();
    const word = LETTER_PAIR_DICTIONARY[key];
    if (word && word.trim() !== '') {
      return word.trim();
    }
    return key;
  }

  /** Returns the display word for Practice views. */
  getDisplayWord(pair: string): string {
    return this.getWord(pair);
  }
}
