import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RANKING_DATA_URL, RankingDataService } from './ranking-data.service';
import { RankingDataset } from '../models/ranking-dataset.model';

const EMPTY_DATASET: RankingDataset = {
  groups: [],
  pokemon: [],
  spriteIndex: {},
  evolutionChains: {},
  species: {},
  typeIcons: {},
};

describe('RankingDataService', () => {
  let service: RankingDataService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RankingDataService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('faz uma única requisição mesmo com várias inscrições', () => {
    const received: RankingDataset[] = [];
    service.dataset$.subscribe((dataset) => received.push(dataset));
    service.dataset$.subscribe((dataset) => received.push(dataset));

    http.expectOne(RANKING_DATA_URL).flush(EMPTY_DATASET);

    expect(received).toEqual([EMPTY_DATASET, EMPTY_DATASET]);
  });

  it('expõe o dataset como signal depois da resposta', () => {
    expect(service.dataset()).toBeUndefined();

    http.expectOne(RANKING_DATA_URL).flush(EMPTY_DATASET);

    expect(service.dataset()).toEqual(EMPTY_DATASET);
  });

  it('repassa o erro quando o arquivo não carrega', () => {
    let failed = false;
    service.dataset$.subscribe({ error: () => (failed = true) });

    http
      .expectOne(RANKING_DATA_URL)
      .flush('não encontrado', { status: 404, statusText: 'Not Found' });

    expect(failed).toBe(true);
  });

  it('marca a falha no signal sem relançar o erro na leitura', () => {
    expect(service.failed()).toBe(false);

    http
      .expectOne(RANKING_DATA_URL)
      .flush('não encontrado', { status: 404, statusText: 'Not Found' });

    expect(service.failed()).toBe(true);
    expect(service.dataset()).toBeUndefined();
  });
});
