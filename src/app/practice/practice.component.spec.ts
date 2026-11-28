import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PracticeComponent } from './practice.component';
import { CubeEngine } from '../shared/cube-engine';
import { BldTracer } from '../shared/bld-tracer';
import { DEFAULT_CORNER_BUFFER, DEFAULT_EDGE_BUFFER, getLetterIndex } from '../shared/letter-scheme';

describe('PracticeComponent', () => {
  let component: PracticeComponent;
  let fixture: ComponentFixture<PracticeComponent>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [PracticeComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(PracticeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create with Y buffers by default', () => {
    expect(component).toBeTruthy();
    expect(component.memoService.edgeBuffer).toBe(DEFAULT_EDGE_BUFFER);
    expect(component.memoService.cornerBuffer).toBe(DEFAULT_CORNER_BUFFER);
  });

  it('should trace U move using Y at UFR/UF and C at DBL/DL', () => {
    const engine = new CubeEngine();
    engine.applyScramble("U");
    const tracer = new BldTracer();

    const edges = tracer.traceEdges(engine.edges, 'Y');
    const corners = tracer.traceCorners(engine.corners, 'Y');

    // U cycles A -> B -> Y -> D -> A, so buffer Y receives B (and traces B -> A -> D)
    expect(edges).toEqual(['B', 'A', 'D']);
    expect(corners).toEqual(['B', 'A', 'D']);

    // C remains solved at DBL/DL
    expect(engine.edges[getLetterIndex('C')]).toBe('C');
    expect(engine.corners[getLetterIndex('C')]).toBe('C');
  });

  it('should trace L move involving C at DL/DBL', () => {
    const engine = new CubeEngine();
    engine.applyScramble("L");
    const tracer = new BldTracer();

    // L cycles D -> L -> C -> R -> D for edges and A -> I -> U -> S for corners
    const edges = tracer.traceEdges(engine.edges, 'Y');
    const corners = tracer.traceCorners(engine.corners, 'Y');
    expect(edges).toContain('C');
    expect(edges).not.toContain('X');
    expect(corners).not.toContain('X');
    expect(corners.length).toBeGreaterThan(0);
  });
});
