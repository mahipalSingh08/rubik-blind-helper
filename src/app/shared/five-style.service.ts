import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { FiveStyleAlgItem } from './default5-algo';
import { customToSpeffz, speffzToCustom } from './letter-scheme';

export interface PairItem {
  pair: string;
  count: number;
}

export interface PairsResponse {
  piece_type: string;
  letter: string;
  total_pairs: number;
  pairs: PairItem[];
}

export interface AlgListResponse {
  piece_type: string;
  pair?: string;
  total: number;
  page: number;
  page_size: number;
  items: FiveStyleAlgItem[];
}

export interface BackendHealth {
  status: string;
  database: string;
  counts: {
    edges: number;
    corners: number;
    total: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class FiveStyleService {
  private readonly baseUrl = 'https://rubik-blind-helper-backend.onrender.com';

  constructor(private http: HttpClient) {}

  private mapItemFromSpeffz(item: FiveStyleAlgItem): FiveStyleAlgItem {
    return {
      ...item,
      sequence: speffzToCustom(item.sequence),
      inverse: item.inverse ? speffzToCustom(item.inverse) : item.inverse,
      basealgo: item.basealgo ? speffzToCustom(item.basealgo) : item.basealgo,
      letters: item.letters ? item.letters.map(l => speffzToCustom(l)) : item.letters
    };
  }

  checkHealth(): Observable<BackendHealth | null> {
    return this.http.get<BackendHealth>(`${this.baseUrl}/health`).pipe(
      catchError(err => {
        console.warn('FastAPI backend health check failed:', err);
        return of(null);
      })
    );
  }

  getLetters(pieceType: 'edges' | 'corners'): Observable<{ piece_type: string; letters: string[] }> {
    return this.http.get<{ piece_type: string; letters: string[] }>(
      `${this.baseUrl}/api/5style/${pieceType}/letters`
    ).pipe(
      map(res => ({
        ...res,
        letters: (res.letters || []).map(l => speffzToCustom(l)).sort()
      }))
    );
  }

  getPairsForLetter(
    pieceType: 'edges' | 'corners',
    letter: string,
    moves?: string
  ): Observable<PairsResponse> {
    const apiLetter = customToSpeffz(letter);
    let params = new HttpParams().set('letter', apiLetter);
    if (moves && moves !== 'all') {
      params = params.set('moves', moves);
    }
    return this.http.get<PairsResponse>(
      `${this.baseUrl}/api/5style/${pieceType}/pairs`,
      { params }
    ).pipe(
      map(res => ({
        ...res,
        letter: speffzToCustom(res.letter),
        pairs: (res.pairs || [])
          .map(p => ({ ...p, pair: speffzToCustom(p.pair) }))
          .sort((a, b) => a.pair.localeCompare(b.pair))
      }))
    );
  }

  getAlgorithmsByPair(
    pieceType: 'edges' | 'corners',
    pair: string,
    moves?: string,
    page: number = 1,
    pageSize: number = 100
  ): Observable<AlgListResponse> {
    let params = new HttpParams()
      .set('pair', customToSpeffz(pair))
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (moves && moves !== 'all') {
      params = params.set('moves', moves);
    }

    return this.http.get<AlgListResponse>(
      `${this.baseUrl}/api/5style/${pieceType}/by-pair`,
      { params }
    ).pipe(
      map(res => ({
        ...res,
        pair: res.pair ? speffzToCustom(res.pair) : res.pair,
        items: (res.items || []).map(item => this.mapItemFromSpeffz(item))
      }))
    );
  }

  getAlgorithm(
    pieceType: 'edges' | 'corners',
    sequence: string
  ): Observable<FiveStyleAlgItem> {
    return this.http.get<FiveStyleAlgItem>(
      `${this.baseUrl}/api/5style/${pieceType}/${customToSpeffz(sequence)}`
    ).pipe(
      map(item => this.mapItemFromSpeffz(item))
    );
  }

  searchAlgorithms(
    pieceType: 'edges' | 'corners',
    query?: string,
    letter?: string,
    moves?: string,
    page: number = 1,
    pageSize: number = 50
  ): Observable<{ total: number; page: number; page_size: number; items: FiveStyleAlgItem[] }> {
    let params = new HttpParams()
      .set('piece_type', pieceType)
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (query) {
      params = params.set('query', customToSpeffz(query));
    }
    if (letter) {
      params = params.set('letter', customToSpeffz(letter));
    }
    if (moves && moves !== 'all') {
      params = params.set('moves', moves);
    }

    return this.http.get<{ total: number; page: number; page_size: number; items: FiveStyleAlgItem[] }>(
      `${this.baseUrl}/api/5style/search`,
      { params }
    ).pipe(
      map(res => ({
        ...res,
        items: (res.items || []).map(item => this.mapItemFromSpeffz(item))
      }))
    );
  }

  updateAlgorithm(
    pieceType: 'edges' | 'corners',
    sequence: string,
    data: { commutator?: string; algorithm?: string; moves?: number; setupmove?: string }
  ): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(
      `${this.baseUrl}/api/5style/${pieceType}/${customToSpeffz(sequence)}`,
      data
    );
  }
}
