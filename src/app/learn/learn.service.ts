import { Injectable } from '@angular/core';
import { migrateTargetKeyXtoC } from '../shared/letter-scheme';

export interface LearnedAlg {
  id: string;
  type: 'edges' | 'corners';
  pair: string;
  cycle: string;
  algorithm: string;
  longAlgorithm?: string;
}

const LEARN_SCHEME_VERSION_KEY = 'bld-learn-scheme-version';
const CURRENT_SCHEME_VERSION = 'custom-y-v1';

@Injectable({
  providedIn: 'root'
})
export class LearnService {
  private STORAGE_KEY = 'bld-learned-algs';
  private algs: LearnedAlg[] = [];

  constructor() {
    this.loadAlgs();
  }

  private loadAlgs() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    const needsMigration = localStorage.getItem(LEARN_SCHEME_VERSION_KEY) !== CURRENT_SCHEME_VERSION;
    if (saved) {
      try {
        const parsed: LearnedAlg[] = JSON.parse(saved);
        this.algs = needsMigration
          ? parsed.map(a => ({ ...a, pair: migrateTargetKeyXtoC(a.pair) }))
          : parsed;
      } catch (e) {
        this.algs = [];
      }
    }
    if (needsMigration) {
      localStorage.setItem(LEARN_SCHEME_VERSION_KEY, CURRENT_SCHEME_VERSION);
      if (saved) {
        this.saveAlgs();
      }
    }
  }

  private saveAlgs() {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.algs));
  }

  getAlgs(): LearnedAlg[] {
    return this.algs;
  }

  addAlg(type: 'edges' | 'corners', pair: string, cycle: string, algorithm: string, longAlgorithm: string) {
    const newAlg: LearnedAlg = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
      type,
      pair,
      cycle,
      algorithm,
      longAlgorithm
    };
    // Don't add duplicate pairs of the same type
    const existingIndex = this.algs.findIndex(a => a.type === type && a.pair === pair);
    if (existingIndex >= 0) {
      this.algs[existingIndex] = newAlg; // Update existing
    } else {
      this.algs.push(newAlg); // Add new
    }
    this.saveAlgs();
  }

  removeAlg(id: string) {
    this.algs = this.algs.filter(a => a.id !== id);
    this.saveAlgs();
  }

  moveAlg(id: string, direction: -1 | 1, filterType: 'all' | 'edges' | 'corners' = 'all') {
    const index = this.algs.findIndex(a => a.id === id);
    if (index === -1) return;

    let swapIndex = -1;
    if (filterType === 'all') {
      swapIndex = index + direction;
    } else {
      if (direction === -1) {
        for (let i = index - 1; i >= 0; i--) {
          if (this.algs[i].type === filterType) { swapIndex = i; break; }
        }
      } else {
        for (let i = index + 1; i < this.algs.length; i++) {
          if (this.algs[i].type === filterType) { swapIndex = i; break; }
        }
      }
    }

    if (swapIndex >= 0 && swapIndex < this.algs.length) {
      const temp = this.algs[index];
      this.algs[index] = this.algs[swapIndex];
      this.algs[swapIndex] = temp;
      this.saveAlgs();
    }
  }
}
