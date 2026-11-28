import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UniqueCasesComponent } from './unique-cases.component';

describe('UniqueCasesComponent', () => {
  let component: UniqueCasesComponent;
  let fixture: ComponentFixture<UniqueCasesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UniqueCasesComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(UniqueCasesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and use C instead of X in unique cases', () => {
    expect(component).toBeTruthy();
    expect(component.edgeCases.some(c => c.base.includes('X'))).toBeFalse();
    expect(component.cornerCases.some(c => c.base.includes('X'))).toBeFalse();
    expect(component.edgeCases.some(c => c.base.includes('C'))).toBeTrue();
    expect(component.cornerCases.some(c => c.base.includes('C'))).toBeTrue();
  });
});
