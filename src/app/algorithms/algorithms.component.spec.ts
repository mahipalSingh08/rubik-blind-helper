import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlgorithmsComponent } from './algorithms.component';

describe('AlgorithmsComponent', () => {
  let component: AlgorithmsComponent;
  let fixture: ComponentFixture<AlgorithmsComponent>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AlgorithmsComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(AlgorithmsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and expose 24 custom cube letters without X', () => {
    expect(component).toBeTruthy();
    expect(component.letters.length).toBe(24);
    expect(component.letters).not.toContain('X');
    expect(component.letters).toContain('Y');
    expect(component.letters).toContain('C');
  });

  it('should navigate through corner pairs in alphabetical order using C at DL/DBL', () => {
    component.changePieceType('corners');
    component.selectPair('AB');
    expect(component.searchPair).toBe('AB');
    expect(component.nextPairName).toBe('AC');

    component.goToNextPair();
    expect(component.searchPair).toBe('AC');
    expect(component.nextPairName).toBe('AD');

    component.selectPair('AW');
    expect(component.nextPairName).toBe('BA');
    component.goToNextPair();
    expect(component.searchPair).toBe('BA');
    expect(component.nextPairName).toBe('BC');
  });

  it('should navigate backwards through pairs', () => {
    component.changePieceType('corners');
    component.selectPair('BA');
    expect(component.prevPairName).toBe('AW');
    component.goToPrevPair();
    expect(component.searchPair).toBe('AW');
  });

  it('should navigate through edge pairs in alphabetical order using C at DL', () => {
    component.changePieceType('edges');
    component.selectPair('AB');
    expect(component.searchPair).toBe('AB');
    expect(component.nextPairName).toBe('AC');

    component.goToNextPair();
    expect(component.searchPair).toBe('AC');

    component.selectPair('AW');
    expect(component.nextPairName).toBe('BA');
    component.goToNextPair();
    expect(component.searchPair).toBe('BA');
    expect(component.nextPairName).toBe('BC');
  });
});
