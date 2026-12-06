import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import dataset from '../../../../../public/data/leveling.json';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { LevelingModule } from '../../leveling.module';
import { LevelingDataset } from '../../models/leveling-dataset.model';
import {
  LevelingRoute,
  ROUTE_RULES,
  RouteRequest,
  RouteStage,
} from '../../models/leveling-route.model';
import { DEFAULT_SETUP, PokemonSetup } from '../../models/pokemon-setup.model';
import { HuntRankingService } from '../../services/hunt-ranking.service';
import { formatHitRange } from '../../utils/route-format';
import { LevelingRouteService } from '../../services/leveling-route.service';
import { LevelingRouteComponent } from './leveling-route.component';

const DATASET = dataset as LevelingDataset;
const REGION_UNLOCKS = { Kanto: 1, Johto: 150, Hoenn: 300, Sinnoh: 600, Unova: 900 };

/** Etapa falsa numa hunt real; os números só precisam ser fáceis de conferir. */
function stageAt(
  huntName: string,
  fromLevel: number,
  toLevel: number,
  hours: number,
  switchGain: number | null,
): RouteStage {
  const hunt = DATASET.hunts.find((entry) => entry.name === huntName)!;
  return {
    hunt,
    wild: DATASET.species.find((entry) => entry.id === hunt.speciesId)!,
    fromLevel,
    toLevel,
    expPerHourStart: 20_000,
    expPerHourEnd: 30_000,
    goldPerHourStart: 0,
    goldPerHourEnd: 0,
    goldTotal: 0,
    hitsStart: 2,
    hitsEnd: 1,
    hours,
    switchGain,
    hitChanges: [],
  };
}

function routeOf(stages: RouteStage[]): LevelingRoute {
  return {
    stages,
    totalHours: stages.reduce((total, stage) => total + stage.hours, 0),
    regionUnlocks: REGION_UNLOCKS,
  };
}

/** Duas etapas, 300 h no total (200 h com VIP). */
const TWO_STAGES = routeOf([
  stageAt('Bosque Florido dos Paras', 1, 49, 10, null),
  stageAt('Colmeia dos Kakuna', 50, 2000, 290, 0.2),
]);

/** Sem a habilidade do Nv. 50 ao 59: a etapa depois do buraco não tem ganho de troca. */
const WITH_SKILL_GAP = routeOf([
  stageAt('Bosque Florido dos Paras', 1, 49, 10, null),
  stageAt('Colmeia dos Kakuna', 60, 2000, 290, null),
]);

describe('LevelingRouteComponent', () => {
  let build: ReturnType<typeof vi.fn<(request: RouteRequest) => Promise<LevelingRoute>>>;

  beforeEach(() => {
    vi.useFakeTimers();
    // O jsdom não tem matchMedia; com movimento reduzido o slide não anima.
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const render = async (
    route: LevelingRoute | Error = TWO_STAGES,
    setup: PokemonSetup = DEFAULT_SETUP,
  ) => {
    build = vi.fn(async () => {
      if (route instanceof Error) {
        throw route;
      }
      return route;
    });
    await TestBed.configureTestingModule({
      imports: [LevelingModule],
      providers: [
        { provide: RankingDataService, useValue: { dataset: signal(undefined) } },
        { provide: LevelingRouteService, useValue: { build } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(LevelingRouteComponent);
    fixture.componentRef.setInput('dataset', DATASET);
    fixture.componentRef.setInput(
      'species',
      DATASET.species.find((entry) => entry.name === setup.name)!,
    );
    fixture.componentRef.setInput('setup', setup);
    fixture.componentRef.setInput('trainerLevel', 1);
    fixture.detectChanges();
    return fixture;
  };

  const element = (fixture: ComponentFixture<LevelingRouteComponent>) =>
    fixture.nativeElement as HTMLElement;
  const toggleButton = (fixture: ComponentFixture<LevelingRouteComponent>) =>
    element(fixture).querySelector<HTMLButtonElement>('.route__toggle')!;
  const body = (fixture: ComponentFixture<LevelingRouteComponent>) =>
    element(fixture).querySelector<HTMLElement>('#leveling-route-body')!;

  /** Passa a espera do formulário (debounce) e deixa o roteiro falso chegar à tela. */
  const settle = async (fixture: ComponentFixture<LevelingRouteComponent>) => {
    fixture.detectChanges();
    await vi.advanceTimersByTimeAsync(ROUTE_RULES.debounceMs);
    fixture.detectChanges();
  };

  const openRoute = async (fixture: ComponentFixture<LevelingRouteComponent>) => {
    toggleButton(fixture).click();
    await settle(fixture);
  };

  it('começa fechado, com o corpo inert e sem calcular', async () => {
    const fixture = await render();
    await settle(fixture);

    expect(toggleButton(fixture).textContent).toContain('Mostrar roteiro');
    expect(toggleButton(fixture).getAttribute('aria-expanded')).toBe('false');
    expect(toggleButton(fixture).getAttribute('aria-controls')).toBe('leveling-route-body');
    expect(body(fixture).inert).toBe(true);
    expect(build).not.toHaveBeenCalled();
  });

  it('o botão abre o roteiro e calcula uma vez', async () => {
    const fixture = await render();
    await openRoute(fixture);

    expect(toggleButton(fixture).textContent).toContain('Esconder roteiro');
    expect(toggleButton(fixture).getAttribute('aria-expanded')).toBe('true');
    expect(body(fixture).inert).toBe(false);
    expect(build).toHaveBeenCalledTimes(1);
    expect(element(fixture).querySelectorAll('app-route-stage')).toHaveLength(2);
    expect(element(fixture).textContent).toContain('2 etapas, 1 troca');
  });

  it('trocar só o nível do Pokémon não recalcula; trocar a qualidade recalcula', async () => {
    const fixture = await render();
    await openRoute(fixture);

    fixture.componentRef.setInput('setup', { ...DEFAULT_SETUP, level: 500 });
    await settle(fixture);
    expect(build).toHaveBeenCalledTimes(1);
    expect(element(fixture).querySelector('.route__you')?.textContent).toContain('Nv. 500');

    fixture.componentRef.setInput('setup', { ...DEFAULT_SETUP, level: 500, quality: 2 });
    await settle(fixture);
    expect(build).toHaveBeenCalledTimes(2);
  });

  it('com VIP o tempo total cai para 2/3', async () => {
    const fixture = await render();
    await openRoute(fixture);
    const total = () => element(fixture).querySelector('.route__figure b')?.textContent?.trim();

    expect(total()).toBe('300 h');

    element(fixture).querySelector<HTMLButtonElement>('[data-value="on"]')!.click();
    fixture.detectChanges();

    expect(total()).toBe('200 h');
  });

  it('marca a etapa atual e mostra a troca com o ganho', async () => {
    const fixture = await render();
    await openRoute(fixture);

    expect(element(fixture).querySelector('app-route-stage.stage--now')?.textContent).toContain(
      'Colmeia dos Kakuna',
    );
    expect(element(fixture).textContent).toContain('Etapa 2 de 2');
    expect(element(fixture).querySelector('.route__strip')?.textContent).toContain(
      'troque de hunt: +20% EXP/h',
    );
  });

  it('no buraco da habilidade mostra o aviso e fica fora do roteiro', async () => {
    const fixture = await render(WITH_SKILL_GAP, { ...DEFAULT_SETUP, level: 55 });
    await openRoute(fixture);

    expect(element(fixture).querySelector('.route__strip--gap')?.textContent).toContain(
      'Sem a habilidade escolhida do Nv. 50 ao Nv. 59',
    );
    expect(element(fixture).textContent).toContain('Fora do roteiro');
    expect(element(fixture).querySelector('app-route-stage.stage--now')).toBeNull();
    expect(element(fixture).textContent).toContain('2 etapas, 0 trocas');
  });

  it('avisa quando o cálculo falha', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const fixture = await render(new Error('falhou'));
    await openRoute(fixture);

    expect(element(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'Não foi possível montar o roteiro.',
    );
  });

  it('a etapa atual mostra a hunt no nível atual e acompanha o formulário sem recalcular', async () => {
    const fixture = await render();
    await openRoute(fixture);
    const ranking = TestBed.inject(HuntRankingService);
    const kakuna = DATASET.hunts.find((entry) => entry.name === 'Colmeia dos Kakuna')!;
    const nowAt = (level: number) => {
      const setup = { ...DEFAULT_SETUP, level };
      const attacker = ranking.attacker(
        DATASET,
        DATASET.species.find((s) => s.name === setup.name)!,
        setup,
      );
      return ranking.huntResult(DATASET, attacker, kakuna)!;
    };
    const currentText = () =>
      element(fixture).querySelector('.stage__now')?.textContent?.replace(/\s+/g, ' ') ?? '';

    const at100 = nowAt(100);
    const hits = formatHitRange({ min: at100.hitsMin, max: at100.hitsMax });
    expect(currentText()).toContain('Agora, no Nv. 100');
    expect(currentText()).toContain('de dano por hit');
    expect(currentText()).toContain(`${hits} ${at100.hitsMax === 1 ? 'hit' : 'hits'} com`);
    expect(currentText()).toContain(`$${at100.goldPerHour.toLocaleString('pt-BR')} gold/h`);
    expect(element(fixture).querySelector('.route__figure--gold b')?.textContent?.trim()).toBe(
      `$${at100.goldPerHour.toLocaleString('pt-BR')}`,
    );

    fixture.componentRef.setInput('setup', { ...DEFAULT_SETUP, level: 500 });
    await settle(fixture);

    expect(currentText()).toContain('Agora, no Nv. 500');
    expect(currentText()).toContain(`${nowAt(500).killsPerHour.toLocaleString('pt-BR')} abates/h`);
    expect(build).toHaveBeenCalledTimes(1);
  });
});
