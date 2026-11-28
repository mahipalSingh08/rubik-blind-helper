import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LearnService } from './learn.service';
import { CommutatorService } from '../shared/commutator.service';
import { CORNER_POSITIONS, EDGE_POSITIONS } from '../shared/letter-scheme';

@Component({
  selector: 'app-learn',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './learn.component.html',
  styleUrls: ['./learn.component.css']
})
export class LearnComponent implements OnInit {
  searchType: 'edges' | 'corners' = 'edges';
  searchPair: string = '';

  filterType: 'all' | 'edges' | 'corners' = 'all';
  showOpposites: boolean = true;

  constructor(
    public learnService: LearnService,
    private commutatorService: CommutatorService
  ) {}

  ngOnInit() {
    const savedShowOpposites = localStorage.getItem('bld-learn-show-opposites');
    if (savedShowOpposites !== null) {
      this.showOpposites = savedShowOpposites === 'true';
    }
  }

  toggleOpposites() {
    this.showOpposites = !this.showOpposites;
    localStorage.setItem('bld-learn-show-opposites', String(this.showOpposites));
  }

  get currentSearchResult() {
    if (this.searchPair.length !== 2) return null;
    const pair = this.searchPair.toUpperCase();

    let algText = '';
    let algLongText = '';
    if (this.searchType === 'edges') {
      const alg = this.commutatorService.getEdgeAlg(pair);
      algText = alg?.short || '';
      algLongText = alg?.long || '';
    } else {
      const alg = this.commutatorService.getCornerAlg(pair);
      algText = alg?.short || '';
      algLongText = alg?.long || '';
    }

    if (!algText) return null;

    return {
      pair,
      cycle: this.getCycleString(this.searchType, pair),
      algorithm: algText,
      longAlgorithm: algLongText
    };
  }

  getCycleString(type: 'edges' | 'corners', pair: string): string {
    if (pair.length !== 2) return '';
    const c1 = pair[0].toUpperCase();
    const c2 = pair[1].toUpperCase();

    if (type === 'edges') {
      const p1 = EDGE_POSITIONS[c1];
      const p2 = EDGE_POSITIONS[c2];
      if (!p1 || !p2) return '';
      return `UF -> ${p1} -> ${p2}`;
    } else {
      const p1 = CORNER_POSITIONS[c1];
      const p2 = CORNER_POSITIONS[c2];
      if (!p1 || !p2) return '';
      return `UFR -> ${p1} -> ${p2}`;
    }
  }

  addAlg() {
    const res = this.currentSearchResult;
    if (res) {
      this.learnService.addAlg(this.searchType, res.pair, res.cycle, res.algorithm, res.longAlgorithm);
      this.searchPair = '';
    }
  }

  get augmentedFilteredAlgs() {
    const algs = this.learnService.getAlgs();
    const filtered = this.filterType === 'all' ? algs : algs.filter(a => a.type === this.filterType);

    return filtered.map(alg => {
      const oppositePair = alg.pair.length === 2 ? alg.pair[1] + alg.pair[0] : '';
      const oppositeCycle = oppositePair ? this.getCycleString(alg.type, oppositePair) : '';
      let oppositeShort = '';
      let oppositeLong = '';

      if (oppositePair) {
        const a = alg.type === 'edges'
          ? this.commutatorService.getEdgeAlg(oppositePair)
          : this.commutatorService.getCornerAlg(oppositePair);

        if (a) {
          oppositeShort = a.short;
          oppositeLong = a.long;
        }
      }

      return {
        ...alg,
        oppositePair,
        oppositeCycle,
        oppositeShort,
        oppositeLong
      };
    });
  }

  removeAlg(id: string) {
    this.learnService.removeAlg(id);
  }

  moveAlg(id: string, direction: -1 | 1) {
    this.learnService.moveAlg(id, direction, this.filterType);
  }
}
