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

  it('should return curated words and pair fallback for ZQ', () => {
    expect(component.dictionary.getWord('LK')).toBe('Loki');
    expect(component.dictionary.getWord('QA')).toBe('Qatil');
    expect(component.dictionary.hasDefaultWord('LK')).toBeTrue();
    expect(component.dictionary.getWord('ZQ')).toBe('ZQ');
    expect(component.dictionary.hasDefaultWord('ZQ')).toBeFalse();
  });

  it('should resolve pair image URLs from manifest', () => {
    expect(component.getPairImageUrl('QA')).toBe('pair-images/QA.webp');
    expect(component.getPairImageUrl('ZQ')).toBeNull();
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

  it('should preload neighboring pairs on selection and mark preloaded images ready immediately', () => {
    const preloadSpy = spyOn(component.pairImage, 'preloadPairs').and.callThrough();

    component.pairImage.markLoaded('SO');
    component.selectPair('SN');

    expect(preloadSpy).toHaveBeenCalled();
    const firstBatch = preloadSpy.calls.mostRecent().args[0] as string[];
    expect(firstBatch).toContain('SO');
    expect(firstBatch).toContain('SM');

    component.nextPair();
    expect(component.activePair).toBe('SO');
    expect(component.imageLoading).toBeFalse();
  });

  it('should track imageLoading until onImageLoad or onImageError completes for uncached pairs', () => {
    component.selectPair('QA');
    if (!component.pairImage.isLoaded('QA')) {
      expect(component.imageLoading).toBeTrue();
    }
    component.onImageLoad('QA');
    expect(component.imageLoading).toBeFalse();
    expect(component.pairImage.isLoaded('QA')).toBeTrue();
  });
});
