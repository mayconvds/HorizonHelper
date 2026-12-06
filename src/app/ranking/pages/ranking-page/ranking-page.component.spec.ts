import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import dataset from '../../../../../public/data/ranking.json';
import { RankingDataset } from '../../../core/models/ranking-dataset.model';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { SEARCH_DEBOUNCE_MS } from '../../components/ranking-controls/ranking-controls.component';
import { RankingModule } from '../../ranking.module';
import { RankingPageComponent } from './ranking-page.component';

const DATASET = dataset as RankingDataset;

describe('RankingPageComponent', () => {
  let harness: RouterTestingHarness;

  const page = () => harness.routeNativeElement as HTMLElement;
  const chartNames = () =>
    [...page().querySelectorAll('.chart__name-text')].map((element) => element.textContent?.trim());
  const cardIds = () => [...page().querySelectorAll('app-pokemon-card')].map((card) => card.id);
  const click = (selector: string) => {
    (page().querySelector(selector) as HTMLElement).click();
    harness.detectChanges();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [RankingModule],
      providers: [
        provideRouter([
          { path: ':groupId', component: RankingPageComponent },
          { path: '', pathMatch: 'full', redirectTo: 'geral' },
        ]),
        {
          provide: RankingDataService,
          useValue: { dataset: signal(DATASET), dataset$: of(DATASET), failed: signal(false) },
        },
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  it('abre a aba pela URL, ordenada pela nota de combate do melhor ao pior', async () => {
    await harness.navigateByUrl('/psiquico');

    expect(chartNames().slice(0, 2)).toEqual(['Mewtwo', 'Deoxys']);
    expect(page().querySelector('h2:not(.chart__title)')?.textContent).toContain(
      'Do 1º ao 43º lugar · Nota de combate',
    );
    expect(document.body.dataset['group']).toBe('psiquico');
  });

  it('reordena gráfico e cartões ao trocar a medida', async () => {
    await harness.navigateByUrl('/psiquico');

    click('app-metric-chart [data-value="total"]');

    expect(chartNames()[0]).toBe('Gallade');
    expect(cardIds()[0]).toBe('gallade');
    expect(page().querySelector('app-pokemon-card .card__position')?.textContent).toContain('1º');
  });

  it('inverte a lista com a ordem do mais fraco ao mais forte', async () => {
    await harness.navigateByUrl('/psiquico');

    click('[data-value="asc"]');

    expect(chartNames()[0]).toBe('Wobbuffet');
    expect(cardIds().at(-1)).toBe('mewtwo');
  });

  it('filtra pela busca e aponta as abas onde o nome aparece', async () => {
    await harness.navigateByUrl('/psiquico');
    const input = page().querySelector('#pokemon-search') as HTMLInputElement;

    input.value = 'charizard';
    input.dispatchEvent(new Event('input'));
    await new Promise((resolve) => setTimeout(resolve, SEARCH_DEBOUNCE_MS + 50));
    harness.detectChanges();

    const links = [...page().querySelectorAll('.empty-search__link')].map((link) =>
      link.textContent?.trim(),
    );
    expect(chartNames()).toEqual([]);
    expect(links).toEqual(expect.arrayContaining(['Fogo', 'Voador']));
  });

  it('marca o campeão da medida no gráfico e no cartão', async () => {
    await harness.navigateByUrl('/fada');

    expect(
      page().querySelector('.chart__row--champion .chart__name-text')?.textContent?.trim(),
    ).toBe('Gardevoir');
    expect(page().querySelector('.pokemon-card--champion')?.id).toBe('gardevoir');
  });

  it('volta para a aba Geral quando a aba não existe', async () => {
    // Espiona em vez de navegar de verdade: desenhar os 345 cartões da aba Geral no jsdom é lento.
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    await harness.navigateByUrl('/nao-existe');

    expect(navigate).toHaveBeenCalledWith(['/', 'geral'], { replaceUrl: true });
  });
});
