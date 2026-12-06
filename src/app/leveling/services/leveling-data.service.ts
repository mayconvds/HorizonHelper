import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, shareReplay, throwError } from 'rxjs';
import { toLoadState } from '../../core/utils/load-state';
import { LevelingDataset } from '../models/leveling-dataset.model';

/** Caminho do dataset publicado em `public/`. */
export const LEVELING_DATA_URL = 'data/leveling.json';

/** Carrega o dataset do "Onde upar" uma única vez. */
@Injectable({ providedIn: 'root' })
export class LevelingDataService {
  private readonly http = inject(HttpClient);

  readonly dataset$: Observable<LevelingDataset> = this.http
    .get<LevelingDataset>(LEVELING_DATA_URL)
    .pipe(
      catchError((error) => {
        console.error('Falha ao carregar os dados do Onde upar', error);
        return throwError(() => error);
      }),
      shareReplay(1),
    );

  private readonly state = toLoadState(this.dataset$);

  /** O mesmo dataset como signal; `undefined` até a resposta chegar ou se ela falhar. */
  readonly dataset = this.state.value;
  /** A requisição falhou: a página mostra o erro em vez do skeleton. */
  readonly failed = this.state.failed;
}
