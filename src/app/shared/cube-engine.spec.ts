import { CubeEngine } from './cube-engine';
import { PHYSICAL_SLOT_LETTERS } from './letter-scheme';

describe('CubeEngine.generateScramble', () => {
  const AXIS: Record<string, string> = {
    U: 'Y', D: 'Y',
    F: 'Z', B: 'Z',
    R: 'X', L: 'X', M: 'X',
  };

  it('should never produce adjacent identical faces or 3 consecutive same-axis moves in standard scrambles', () => {
    for (let i = 0; i < 500; i++) {
      const scramble = CubeEngine.generateScramble('standard', 20);
      const moves = scramble.trim().split(/\s+/);

      expect(moves.length).toBe(20);

      for (let j = 0; j < moves.length; j++) {
        const face = moves[j][0];
        expect(['U', 'D', 'F', 'B', 'L', 'R']).toContain(face);

        if (j >= 1) {
          const prevFace = moves[j - 1][0];
          expect(face).not.toBe(prevFace);
        }

        if (j >= 2) {
          const prevFace1 = moves[j - 1][0];
          const prevFace2 = moves[j - 2][0];
          const threeSameAxis =
            AXIS[face] === AXIS[prevFace1] &&
            AXIS[prevFace1] === AXIS[prevFace2];
          expect(threeSameAxis).withContext(`Scramble "${scramble}" has 3 same-axis moves at index ${j}`).toBeFalse();
        }
      }
    }
  });

  it('should respect moveSet and requested length for ruf and ru scrambles', () => {
    for (const [moveSet, allowedFaces] of [
      ['ruf', ['R', 'U', 'F']],
      ['ru', ['R', 'U']],
    ] as const) {
      for (let i = 0; i < 50; i++) {
        const scramble = CubeEngine.generateScramble(moveSet, 15);
        const moves = scramble.trim().split(/\s+/);
        expect(moves.length).toBe(15);

        for (let j = 0; j < moves.length; j++) {
          const face = moves[j][0];
          expect(allowedFaces as readonly string[]).toContain(face);
          if (j >= 1) {
            expect(face).not.toBe(moves[j - 1][0]);
          }
        }
      }
    }
  });

  it('should keep corners solved and avoid same-face repeats in mu scrambles', () => {
    for (let i = 0; i < 50; i++) {
      const scramble = CubeEngine.generateScramble('mu', 20);
      const moves = scramble ? scramble.trim().split(/\s+/) : [];

      for (let j = 0; j < moves.length; j++) {
        const face = moves[j][0];
        expect(['M', 'U']).toContain(face);
        if (j >= 1) {
          expect(face).not.toBe(moves[j - 1][0]);
        }
      }

      const engine = new CubeEngine();
      engine.applyScramble(scramble);
      expect(engine.corners).toEqual([...PHYSICAL_SLOT_LETTERS]);
    }
  });
});
