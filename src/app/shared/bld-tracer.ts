import {
  EDGE_PIECES,
  CORNER_PIECES,
  DEFAULT_EDGE_BUFFER,
  DEFAULT_CORNER_BUFFER,
  getLetterIndex,
  isValidCubeLetter
} from './letter-scheme';

export class BldTracer {
  private edgePieces = EDGE_PIECES;
  private cornerPieces = CORNER_PIECES;

  private l(letter: string): number {
    return getLetterIndex(letter);
  }

  private getPiece(sticker: string, pieces: string[][]): string[] {
    return pieces.find(p => p.includes(sticker)) || [];
  }

  traceEdges(edgesState: string[], buffer: string): string[] {
    const safeBuffer = isValidCubeLetter(buffer) ? buffer.toUpperCase() : DEFAULT_EDGE_BUFFER;
    const solution: string[] = [];
    const state = [...edgesState];
    const bufferPiece = this.getPiece(safeBuffer, this.edgePieces);
    const visited = new Set<string>();

    while (true) {
      const currentSticker = state[this.l(safeBuffer)];

      if (bufferPiece.includes(currentSticker)) {
        let breakTarget = '';
        for (const p of this.edgePieces) {
          if (p === bufferPiece) continue;

          const sticker1 = p[0];
          const sittingAt1 = state[this.l(sticker1)];

          if (!p.includes(sittingAt1)) {
            if (!visited.has(sticker1)) {
              breakTarget = sticker1;
              break;
            }
          } else if (sittingAt1 !== sticker1) {
            if (!visited.has(sticker1)) {
              breakTarget = sticker1;
              break;
            }
          }
        }

        if (!breakTarget) break;

        solution.push(breakTarget);
        visited.add(breakTarget);

        const t1 = safeBuffer;
        const t2 = breakTarget;
        const opp1 = bufferPiece.find(s => s !== t1)!;
        const opp2 = this.getPiece(t2, this.edgePieces).find(s => s !== t2)!;

        let temp = state[this.l(t1)]; state[this.l(t1)] = state[this.l(t2)]; state[this.l(t2)] = temp;
        if (opp1 !== t2) {
          temp = state[this.l(opp1)]; state[this.l(opp1)] = state[this.l(opp2)]; state[this.l(opp2)] = temp;
        }
      } else {
        const target = currentSticker;
        solution.push(target);

        const t1 = safeBuffer;
        const t2 = target;
        const opp1 = bufferPiece.find(s => s !== t1)!;
        const opp2 = this.getPiece(t2, this.edgePieces).find(s => s !== t2)!;

        let temp = state[this.l(t1)]; state[this.l(t1)] = state[this.l(t2)]; state[this.l(t2)] = temp;
        if (opp1 !== t2) {
          temp = state[this.l(opp1)]; state[this.l(opp1)] = state[this.l(opp2)]; state[this.l(opp2)] = temp;
        }
      }
    }

    return solution;
  }

  traceCorners(cornersState: string[], buffer: string): string[] {
    const safeBuffer = isValidCubeLetter(buffer) ? buffer.toUpperCase() : DEFAULT_CORNER_BUFFER;
    const solution: string[] = [];
    const state = [...cornersState];
    const bufferPiece = this.getPiece(safeBuffer, this.cornerPieces);
    const visited = new Set<string>();

    while (true) {
      const currentSticker = state[this.l(safeBuffer)];

      if (bufferPiece.includes(currentSticker)) {
        let breakTarget = '';
        for (const p of this.cornerPieces) {
          if (p === bufferPiece) continue;

          const s1 = p[0];
          const sitting = state[this.l(s1)];

          if (!p.includes(sitting)) {
            if (!visited.has(s1)) { breakTarget = s1; break; }
          } else if (sitting !== s1) {
            if (!visited.has(s1)) { breakTarget = s1; break; }
          }
        }

        if (!breakTarget) break;

        solution.push(breakTarget);
        visited.add(breakTarget);
        this.swapCorners(state, safeBuffer, breakTarget);
      } else {
        const target = currentSticker;
        solution.push(target);
        this.swapCorners(state, safeBuffer, target);
      }
    }

    return solution;
  }

  private swapCorners(state: string[], b: string, t: string) {
    const bp = this.getPiece(b, this.cornerPieces);
    const tp = this.getPiece(t, this.cornerPieces);

    const bIdx = bp.indexOf(b);
    const tIdx = tp.indexOf(t);

    const b1 = b;
    const b2 = bp[(bIdx + 1) % 3];
    const b3 = bp[(bIdx + 2) % 3];

    const t1 = t;
    const t2 = tp[(tIdx + 1) % 3];
    const t3 = tp[(tIdx + 2) % 3];

    let temp = state[this.l(b1)]; state[this.l(b1)] = state[this.l(t1)]; state[this.l(t1)] = temp;
    temp = state[this.l(b2)]; state[this.l(b2)] = state[this.l(t2)]; state[this.l(t2)] = temp;
    temp = state[this.l(b3)]; state[this.l(b3)] = state[this.l(t3)]; state[this.l(t3)] = temp;
  }
}
