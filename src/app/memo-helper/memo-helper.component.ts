import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CORNER_POSITIONS, CUBE_LETTERS, EDGE_POSITIONS } from '../shared/letter-scheme';

@Component({
  selector: 'app-memo-helper',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './memo-helper.component.html',
  styleUrls: ['./memo-helper.component.css']
})
export class MemoHelperComponent implements OnInit {
  flashcardFlipped = false;
  currentLetter = 'A';
  currentPosition = '';
  mode: 'corners' | 'edges' = 'corners';

  private letters = CUBE_LETTERS;

  ngOnInit() {
    this.nextCard();
  }

  setMode(newMode: 'corners' | 'edges') {
    this.mode = newMode;
    this.nextCard();
  }

  nextCard() {
    this.flashcardFlipped = false;
    const idx = Math.floor(Math.random() * this.letters.length);
    this.currentLetter = this.letters[idx];
    this.currentPosition = this.mode === 'corners'
      ? CORNER_POSITIONS[this.currentLetter]
      : EDGE_POSITIONS[this.currentLetter];
  }

  flipCard() {
    this.flashcardFlipped = !this.flashcardFlipped;
  }
}
