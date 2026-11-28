import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DictionaryService } from '../shared/dictionary.service';
import { PairImageService } from '../shared/pair-image.service';

@Component({
  selector: 'app-word-association',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './word-association.component.html',
  styleUrls: ['./word-association.component.css']
})
export class WordAssociationComponent implements OnInit {
  letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  selectedLetter: string | null = null;
  activePair: string | null = null;
  searchPair: string = '';
  searchError: string = '';
  customInput: string = '';
  failedImages = new Set<string>();
  imageUploadError: string = '';

  constructor(
    public dictionary: DictionaryService,
    public pairImage: PairImageService
  ) {}

  ngOnInit() {
    const saved = localStorage.getItem('word-dict-search-state');
    if (saved) {
      try {
        const state = JSON.parse(saved);
        if (state.searchPair && state.searchPair.length === 2 && state.searchPair[0] !== state.searchPair[1]) {
          this.searchPair = state.searchPair;
          this.onSearch();
        } else if (state.selectedLetter) {
          this.selectedLetter = state.selectedLetter;
          this.searchPair = state.selectedLetter;
        }
      } catch (e) {}
    }
  }

  // Get valid second letters (skips same letter: AA, BB, CC, etc.)
  getValidSecondLetters(first: string): string[] {
    return this.letters.filter(second => second !== first);
  }

  // All 650 valid off-diagonal letter pairs (A-Z)
  getAllValidPairs(): string[] {
    const pairs: string[] = [];
    for (const first of this.letters) {
      for (const second of this.letters) {
        if (first !== second) {
          pairs.push(first + second);
        }
      }
    }
    return pairs;
  }

  getPairIndexInfo(): { current: number; total: number } {
    const all = this.getAllValidPairs();
    if (!this.activePair) return { current: 0, total: all.length };
    const idx = all.indexOf(this.activePair);
    return { current: idx >= 0 ? idx + 1 : 0, total: all.length };
  }

  prevPair() {
    if (!this.activePair) return;
    const all = this.getAllValidPairs();
    let idx = all.indexOf(this.activePair);
    if (idx === -1) idx = 0;
    const prevIdx = (idx - 1 + all.length) % all.length;
    this.selectPair(all[prevIdx], false);
  }

  nextPair() {
    if (!this.activePair) return;
    const all = this.getAllValidPairs();
    let idx = all.indexOf(this.activePair);
    if (idx === -1) idx = 0;
    const nextIdx = (idx + 1) % all.length;
    this.selectPair(all[nextIdx], false);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardNav(event: KeyboardEvent) {
    if (!this.activePair) return;
    const target = event.target as HTMLElement;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
      return;
    }
    if (event.key === 'ArrowLeft') {
      this.prevPair();
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      this.nextPair();
      event.preventDefault();
    }
  }

  saveState() {
    localStorage.setItem('word-dict-search-state', JSON.stringify({
      searchPair: this.searchPair,
      selectedLetter: this.selectedLetter,
      activePair: this.activePair
    }));
  }

  onSearch() {
    this.searchError = '';
    this.searchPair = this.searchPair.toUpperCase().replace(/[^A-Z]/g, '');
    if (this.searchPair.length === 2) {
      const first = this.searchPair[0];
      const second = this.searchPair[1];
      if (first === second) {
        this.searchError = `${this.searchPair} is a same-letter pair and is not used.`;
        this.activePair = null;
        return;
      }
      this.selectedLetter = first;
      this.selectPair(this.searchPair, false);
    } else if (this.searchPair.length === 1) {
      this.selectedLetter = this.searchPair;
      this.activePair = null;
    } else {
      this.activePair = null;
    }
    this.saveState();
  }

  focusCustomInput() {
    if (this.activePair) {
      setTimeout(() => {
        const input = document.querySelector('.custom-section input') as HTMLInputElement;
        if (input) input.focus();
      }, 50);
    }
  }

  selectLetter(letter: string) {
    if (this.selectedLetter === letter && !this.activePair) {
      this.selectedLetter = null;
      this.activePair = null;
      this.searchPair = '';
    } else {
      this.selectedLetter = letter;
      this.activePair = null;
      this.searchPair = letter;
    }
    this.searchError = '';
    this.saveState();
  }

  selectPair(pair: string, shouldScroll: boolean = false) {
    this.activePair = pair;
    this.searchPair = pair;
    this.selectedLetter = pair[0];
    this.customInput = this.dictionary.getCustomWord(pair);
    this.searchError = '';
    this.imageUploadError = '';
    this.saveState();
    if (shouldScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  closeEditor() {
    this.activePair = null;
    this.searchPair = '';
    this.searchError = '';
    this.imageUploadError = '';
    this.saveState();
  }

  saveCustomWord() {
    if (this.activePair) {
      this.dictionary.setCustomWord(this.activePair, this.customInput);
    }
  }

  clearCustomWord() {
    if (this.activePair) {
      this.dictionary.setCustomWord(this.activePair, '');
      this.customInput = '';
    }
  }

  getPairImageUrl(pair: string): string | null {
    if (this.failedImages.has(pair)) return null;
    return this.pairImage.getImageUrl(pair);
  }

  onImageError(pair: string) {
    this.failedImages.add(pair);
  }

  async onImageFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !this.activePair) return;

    this.imageUploadError = '';
    try {
      this.failedImages.delete(this.activePair);
      await this.pairImage.saveCustomImage(this.activePair, file);
    } catch {
      this.imageUploadError = 'Could not load that image file.';
    } finally {
      input.value = '';
    }
  }

  async resetCustomImage() {
    if (!this.activePair) return;
    this.failedImages.delete(this.activePair);
    this.imageUploadError = '';
    await this.pairImage.removeCustomImage(this.activePair);
  }
}
