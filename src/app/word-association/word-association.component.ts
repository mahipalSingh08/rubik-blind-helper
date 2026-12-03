import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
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
export class WordAssociationComponent implements OnInit, OnDestroy {
  readonly letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  private readonly allValidPairs: string[];
  private readonly pairIndexMap = new Map<string, number>();

  selectedLetter: string | null = null;
  activePair: string | null = null;
  searchPair: string = '';
  searchError: string = '';
  failedImages = new Set<string>();
  imageLoading = false;

  private preloadTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    public dictionary: DictionaryService,
    public pairImage: PairImageService
  ) {
    const pairs: string[] = [];
    for (const first of this.letters) {
      for (const second of this.letters) {
        if (first !== second) {
          this.pairIndexMap.set(first + second, pairs.length);
          pairs.push(first + second);
        }
      }
    }
    this.allValidPairs = pairs;
  }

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
          this.scheduleLetterPreload(state.selectedLetter);
        }
      } catch (e) {}
    }
  }

  ngOnDestroy() {
    if (this.preloadTimer !== null) {
      clearTimeout(this.preloadTimer);
      this.preloadTimer = null;
    }
  }

  // Get valid second letters (skips same letter: AA, BB, CC, etc.)
  getValidSecondLetters(first: string): string[] {
    return this.letters.filter(second => second !== first);
  }

  // All 650 valid off-diagonal letter pairs (A-Z)
  getAllValidPairs(): string[] {
    return this.allValidPairs;
  }

  getPairIndexInfo(): { current: number; total: number } {
    const total = this.allValidPairs.length;
    if (!this.activePair) return { current: 0, total };
    const idx = this.pairIndexMap.get(this.activePair);
    return { current: idx !== undefined ? idx + 1 : 0, total };
  }

  prevPair() {
    if (!this.activePair) return;
    const total = this.allValidPairs.length;
    const idx = this.pairIndexMap.get(this.activePair) ?? 0;
    const prevIdx = (idx - 1 + total) % total;
    this.selectPair(this.allValidPairs[prevIdx], false);
  }

  nextPair() {
    if (!this.activePair) return;
    const total = this.allValidPairs.length;
    const idx = this.pairIndexMap.get(this.activePair) ?? 0;
    const nextIdx = (idx + 1) % total;
    this.selectPair(this.allValidPairs[nextIdx], false);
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
        this.imageLoading = false;
        return;
      }
      this.selectedLetter = first;
      this.selectPair(this.searchPair, false);
    } else if (this.searchPair.length === 1) {
      this.selectedLetter = this.searchPair;
      this.activePair = null;
      this.imageLoading = false;
      this.scheduleLetterPreload(this.selectedLetter);
    } else {
      this.activePair = null;
      this.imageLoading = false;
    }
    this.saveState();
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
      this.scheduleLetterPreload(letter);
    }
    this.imageLoading = false;
    this.searchError = '';
    this.saveState();
  }

  selectPair(pair: string, shouldScroll: boolean = false) {
    this.activePair = pair;
    this.searchPair = pair;
    this.selectedLetter = pair[0];
    this.searchError = '';
    this.imageLoading = !!this.getPairImageUrl(pair) && !this.pairImage.isLoaded(pair);
    this.preloadAroundPair(pair);
    this.scheduleLetterPreload(pair[0]);
    this.saveState();
    if (shouldScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  closeEditor() {
    this.activePair = null;
    this.searchPair = '';
    this.searchError = '';
    this.imageLoading = false;
    this.saveState();
  }

  getPairImageUrl(pair: string): string | null {
    if (this.failedImages.has(pair)) return null;
    return this.pairImage.getImageUrl(pair);
  }

  onImageLoad(pair: string) {
    this.pairImage.markLoaded(pair);
    if (this.activePair === pair) {
      this.imageLoading = false;
    }
  }

  onImageError(pair: string) {
    this.failedImages.add(pair);
    this.pairImage.markFailed(pair);
    if (this.activePair === pair) {
      this.imageLoading = false;
    }
  }

  private preloadAroundPair(pair: string) {
    this.pairImage.preload(pair);
    const idx = this.pairIndexMap.get(pair);
    if (idx === undefined) return;

    const total = this.allValidPairs.length;
    const neighbors: string[] = [];
    for (let offset = 1; offset <= 6; offset++) {
      neighbors.push(this.allValidPairs[(idx + offset) % total]);
      neighbors.push(this.allValidPairs[(idx - offset + total) % total]);
    }
    this.pairImage.preloadPairs(neighbors);
  }

  private scheduleLetterPreload(letter: string) {
    if (this.preloadTimer !== null) {
      clearTimeout(this.preloadTimer);
    }
    this.preloadTimer = setTimeout(() => {
      this.preloadTimer = null;
      const letterPairs = this.getValidSecondLetters(letter).map(second => letter + second);
      this.pairImage.preloadPairs(letterPairs);
    }, 120);
  }
}
