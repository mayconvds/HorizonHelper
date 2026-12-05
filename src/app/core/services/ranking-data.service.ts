import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, catchError, shareReplay, throwError } from 'rxjs';
import { RankingDataset } from '../models/ranking-dataset.model';

/** Caminho do dataset publicado em `public/`. */
export const RANKING_DATA_URL = 'data/ranking.json';

/** Carrega o dataset do ranking uma única vez e o compartilha com toda a aplicação. */
@Injectable({ providedIn: 'root' })
export class RankingDataService {
  private readonly http = inject(HttpClient);

  /** Dataset completo; a requisição é feita na primeira inscrição e reaproveitada nas demais. */
  readonly dataset$: Observable<RankingDataset> = this.http
    .get<RankingDataset>(RANKING_DATA_URL)
    .pipe(
      catchError((error) => {
        console.error('Falha ao carregar o ranking', error);
        return throwError(() => error);
      }),
      shareReplay(1),
    );

  /** O mesmo dataset como signal; `undefined` até a resposta chegar. */
  readonly dataset = toSignal(this.dataset$);
}
