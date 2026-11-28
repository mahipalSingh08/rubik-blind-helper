import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WordAssociationComponent } from './word-association.component';

describe('WordAssociationComponent', () => {
  let component: WordAssociationComponent;
  let fixture: ComponentFixture<WordAssociationComponent>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [WordAssociationComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(WordAssociationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and expose 26 letters (650 valid pairs)', () => {
    expect(component).toBeTruthy();
    expect(component.letters.length).toBe(26);
    expect(component.getAllValidPairs().length).toBe(650);
  });

  it('should return Excel word for LK and pair fallback for ZQ', () => {
    expect(component.dictionary.getWord('LK')).toBe('Loki');
    expect(component.dictionary.hasDefaultWord('LK')).toBeTrue();
    expect(component.dictionary.getWord('ZQ')).toBe('ZQ');
    expect(component.dictionary.hasDefaultWord('ZQ')).toBeFalse();
  });

  it('should allow searching ZQ and reject same-letter pair ZZ', () => {
    component.searchPair = 'zq';
    component.onSearch();
    expect(component.activePair).toBe('ZQ');
    expect(component.searchError).toBe('');

    component.searchPair = 'zz';
    component.onSearch();
    expect(component.activePair).toBeNull();
    expect(component.searchError).toContain('ZZ');
  });

  it('should save and reset custom words', () => {
    component.selectPair('ZQ');
    component.customInput = 'Zebra Queen';
    component.saveCustomWord();
    expect(component.dictionary.getWord('ZQ')).toBe('Zebra Queen');

    component.clearCustomWord();
    expect(component.dictionary.getWord('ZQ')).toBe('ZQ');
  });
});
