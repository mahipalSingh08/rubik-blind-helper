import { Injectable } from '@angular/core';
import {
  CUBE_LETTERS,
  DEFAULT_CORNER_BUFFER,
  DEFAULT_EDGE_BUFFER,
  isValidCubeLetter,
  speffzToCustom
} from './letter-scheme';

export interface CubePairs {
  cornerPairs: string[];
  edgePairs: string[];
}

const MEMO_STATE_KEY = 'bld-memo-state';
const MEMO_SCHEME_VERSION_KEY = 'bld-memo-scheme-version';
const CURRENT_SCHEME_VERSION = 'custom-y-v1';

@Injectable({
  providedIn: 'root'
})
export class MemoService {
  pairCount: number = 6;
  cornerBuffer: string = DEFAULT_CORNER_BUFFER;
  edgeBuffer: string = DEFAULT_EDGE_BUFFER;

  cornerPairs: string[] = [];
  edgePairs: string[] = [];

  hasGenerated: boolean = false;

  // Multi-Blind state
  multiCubeCount: number = 2;
  multiPairsEach: number = 6;
  multiCubes: CubePairs[] = [];
  hasGeneratedMulti: boolean = false;

  readonly ALL_LETTERS = CUBE_LETTERS;

  constructor() {
    this.loadState();
  }

  private normalizeBuffer(val: string | undefined, fallback: string, needsMigration: boolean): string {
    const upper = (val || '').toUpperCase().trim();
    if (!upper) return fallback;
    const migrated = needsMigration ? speffzToCustom(upper) : upper;
    return isValidCubeLetter(migrated) ? migrated : fallback;
  }

  private loadState() {
    const saved = localStorage.getItem(MEMO_STATE_KEY);
    const needsMigration = localStorage.getItem(MEMO_SCHEME_VERSION_KEY) !== CURRENT_SCHEME_VERSION;

    if (saved) {
      try {
        const state = JSON.parse(saved);
        this.pairCount = state.pairCount || 6;
        this.cornerBuffer = this.normalizeBuffer(state.cornerBuffer, DEFAULT_CORNER_BUFFER, needsMigration);
        this.edgeBuffer = this.normalizeBuffer(state.edgeBuffer, DEFAULT_EDGE_BUFFER, needsMigration);
        this.cornerPairs = state.cornerPairs || [];
        this.edgePairs = state.edgePairs || [];
        this.hasGenerated = state.hasGenerated || false;

        this.multiCubeCount = state.multiCubeCount || 2;
        this.multiPairsEach = state.multiPairsEach || 6;
        this.multiCubes = state.multiCubes || [];
        this.hasGeneratedMulti = state.hasGeneratedMulti || false;
      } catch (e) {
        console.error('Failed to parse memo state from local storage', e);
      }
    }

    if (needsMigration) {
      localStorage.setItem(MEMO_SCHEME_VERSION_KEY, CURRENT_SCHEME_VERSION);
      if (saved) {
        this.saveState();
      }
    }
  }

  saveState() {
    const state = {
      pairCount: this.pairCount,
      cornerBuffer: this.cornerBuffer,
      edgeBuffer: this.edgeBuffer,
      cornerPairs: this.cornerPairs,
      edgePairs: this.edgePairs,
      hasGenerated: this.hasGenerated,
      multiCubeCount: this.multiCubeCount,
      multiPairsEach: this.multiPairsEach,
      multiCubes: this.multiCubes,
      hasGeneratedMulti: this.hasGeneratedMulti
    };
    localStorage.setItem(MEMO_STATE_KEY, JSON.stringify(state));
    localStorage.setItem(MEMO_SCHEME_VERSION_KEY, CURRENT_SCHEME_VERSION);
  }

  shuffle(arr: string[]): string[] {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  makePairs(bufferLetter: string, count: number): string[] {
    const buffer = (bufferLetter || '').toUpperCase();
    let pool = this.ALL_LETTERS.filter(l => l !== buffer);
    pool = this.shuffle(pool);

    const pairs: string[] = [];
    let i = 0;
    while (pairs.length < count && i + 1 < pool.length) {
      const a = pool[i];
      let b = pool[i + 1];
      if (a === b && i + 2 < pool.length) {
        b = pool[i + 2];
        pool[i + 2] = pool[i + 1];
      }
      pairs.push(a + b);
      i += 2;
    }
    return pairs;
  }

  generate() {
    const count = Math.min(11, Math.max(1, this.pairCount || 6));
    const cornerBuffer = this.cornerBuffer || DEFAULT_CORNER_BUFFER;
    const edgeBuffer = this.edgeBuffer || DEFAULT_EDGE_BUFFER;

    this.cornerPairs = this.makePairs(cornerBuffer, count);
    this.edgePairs = this.makePairs(edgeBuffer, count);
    this.hasGenerated = true;

    this.saveState();
  }

  generateMulti() {
    const count = Math.min(11, Math.max(1, this.multiPairsEach || 6));
    const cubes = Math.min(20, Math.max(2, this.multiCubeCount || 2));
    const cornerBuffer = this.cornerBuffer || DEFAULT_CORNER_BUFFER;
    const edgeBuffer = this.edgeBuffer || DEFAULT_EDGE_BUFFER;

    this.multiCubes = [];
    for (let i = 0; i < cubes; i++) {
      this.multiCubes.push({
        cornerPairs: this.makePairs(cornerBuffer, count),
        edgePairs: this.makePairs(edgeBuffer, count)
      });
    }
    this.hasGeneratedMulti = true;
    this.saveState();
  }
}
