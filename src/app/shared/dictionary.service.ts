import { Injectable } from '@angular/core';
import { LETTER_PAIR_DICTIONARY } from './letter-pair-dictionary';

@Injectable({
  providedIn: 'root'
})
export class DictionaryService {
  private customWords: Record<string, string> = {};

  constructor() {
    this.loadCustomWords();
  }

  private loadCustomWords() {
    const saved = localStorage.getItem('customWords');
    if (saved) {
      try {
        this.customWords = JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse custom words from localStorage', e);
      }
    }
  }

  private saveCustomWords() {
    localStorage.setItem('customWords', JSON.stringify(this.customWords));
  }

  /** Returns true when the Excel dictionary has a curated word for this pair. */
  hasDefaultWord(pair: string): boolean {
    return !!LETTER_PAIR_DICTIONARY[pair.toUpperCase()];
  }

  /** Returns the priority word (custom override -> Excel word -> fallback pair letters). */
  getWord(pair: string): string {
    const key = pair.toUpperCase();
    const custom = this.customWords[key];
    if (custom && custom.trim() !== '') {
      return custom.trim();
    }
    const excelWord = LETTER_PAIR_DICTIONARY[key];
    if (excelWord && excelWord.trim() !== '') {
      return excelWord.trim();
    }
    return key;
  }

  /** Returns the display word for Memo Gen / Practice views. */
  getDisplayWord(pair: string): string {
    return this.getWord(pair);
  }

  getCustomWord(pair: string): string {
    return this.customWords[pair.toUpperCase()] || '';
  }

  setCustomWord(pair: string, word: string) {
    const key = pair.toUpperCase();
    if (word && word.trim() !== '') {
      this.customWords[key] = word.trim();
    } else {
      delete this.customWords[key];
    }
    this.saveCustomWords();
  }

  hasCustomWord(pair: string): boolean {
    return !!this.customWords[pair.toUpperCase()];
  }
}
