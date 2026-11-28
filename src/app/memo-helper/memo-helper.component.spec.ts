import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MemoHelperComponent } from './memo-helper.component';
import { CORNER_POSITIONS, EDGE_POSITIONS } from '../shared/letter-scheme';

describe('MemoHelperComponent', () => {
  let component: MemoHelperComponent;
  let fixture: ComponentFixture<MemoHelperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemoHelperComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(MemoHelperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and never generate X flashcards', () => {
    expect(component).toBeTruthy();
    for (let i = 0; i < 60; i++) {
      component.nextCard();
      expect(component.currentLetter).not.toBe('X');
      expect(component.currentPosition).toBeTruthy();
    }
    expect(EDGE_POSITIONS['Y']).toBe('UF');
    expect(CORNER_POSITIONS['Y']).toBe('UFR');
    expect(EDGE_POSITIONS['C']).toBe('DL');
    expect(CORNER_POSITIONS['C']).toBe('DBL');
  });
});
