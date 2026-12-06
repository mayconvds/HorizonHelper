import { TestBed } from '@angular/core/testing';
import dataset from '../../../../public/data/leveling.json';
import { LevelingDataset } from '../models/leveling-dataset.model';
import { LevelingRoute, RouteRequest, RouteStage } from '../models/leveling-route.model';
import { DEFAULT_SETUP, PokemonSetup } from '../models/pokemon-setup.model';
import { expToNextLevel } from '../utils/level-exp';
import { goldPerKill } from '../utils/loot-value';
import { LevelingRouteService } from './leveling-route.service';

const DATASET = dataset as LevelingDataset;
const species = (name: string) => DATASET.species.find((entry) => entry.name === name)!;

const CHARIZARD: PokemonSetup = { ...DEFAULT_SETUP, name: 'Charizard' };
const request = (patch: Partial<RouteRequest> = {}): RouteRequest => ({
  dataset: DATASET,
  species: species('Charizard'),
  setup: CHARIZARD,
  trainerLevel: 1,
  skillId: '',
  ...patch,
});

/** O roteiro padrão leva ~1 s; ele é calculado uma vez e reaproveitado pelos testes. */
const ROUTE_TIMEOUT_MS = 20_000;

describe('LevelingRouteService', () => {
  let service: LevelingRouteService;
  const progress: number[] = [];
  let charizardRoute: Promise<LevelingRoute> | undefined;
  const defaultRoute = () =>
    (charizardRoute ??= service.build(request(), {
      onProgress: (fraction) => progress.push(fraction),
    }));

  beforeEach(() => (service = TestBed.inject(LevelingRouteService)));

  it(
    'Charizard padrão: 13 etapas, com tick de 250 ms e recarga entre as lutas',
    async () => {
      const route = await defaultRoute();

      expect(route.stages.map((stage) => [stage.fromLevel, stage.hunt.name])).toEqual([
        [1, 'Bosque Florido dos Paras'],
        [10, 'Colmeia dos Kakuna'],
        [32, 'Fábrica dos Magnemite'],
        [66, 'Bosque Florido dos Parasect'],
        [121, 'Fábrica dos Magneton'],
        [155, 'Bosque dos Sunkern'],
        [346, 'Floresta dos Forretress'],
        [466, 'Floresta dos Scizor'],
        [485, 'Floresta dos Nincada'],
        [571, 'Cripta dos Shedinja'],
        [941, 'Geleira dos Snover'],
        [1326, 'Colmeia dos Sewaddle'],
        [1560, 'Colmeia dos Durant'],
      ]);
      expect(route.totalHours).toBeGreaterThan(13_000);
      expect(route.totalHours).toBeLessThan(13_300);
    },
    ROUTE_TIMEOUT_MS,
  );

  it(
    'as etapas cobrem do Nv. 1 ao 2.000 sem buracos',
    async () => {
      const { stages } = await defaultRoute();

      expect(stages[0].fromLevel).toBe(1);
      expect(stages.at(-1)!.toLevel).toBe(2000);
      stages
        .slice(1)
        .forEach((stage, index) => expect(stage.fromLevel).toBe(stages[index].toLevel + 1));
    },
    ROUTE_TIMEOUT_MS,
  );

  it(
    'toda troca rende pelo menos 5% e nenhuma etapa do meio tem menos de 5 níveis',
    async () => {
      const { stages } = await defaultRoute();

      stages.slice(1).forEach((stage) => expect(stage.switchGain!).toBeGreaterThanOrEqual(0.05));
      stages
        .slice(1, -1)
        .forEach((stage) => expect(stage.toLevel - stage.fromLevel + 1).toBeGreaterThanOrEqual(5));
    },
    ROUTE_TIMEOUT_MS,
  );

  it(
    'nenhuma hunt aparece antes de ser liberada para o treinador',
    async () => {
      // O pedido padrão já usa o treinador no Nv. 1, que acompanha o Pokémon (R2).
      const { stages } = await defaultRoute();

      stages.forEach((stage) =>
        expect(stage.hunt.unlockLevel).toBeLessThanOrEqual(stage.fromLevel),
      );
    },
    ROUTE_TIMEOUT_MS,
  );

  it(
    'com uma habilidade aprendida depois do Nv. 1, o roteiro começa quando ela é aprendida',
    async () => {
      // O Charizard aprende Flamethrower no Nv. 47; antes disso não há golpe para usar.
      const { stages } = await service.build(request({ skillId: 'flamethrower' }));

      expect(stages[0].fromLevel).toBe(47);
      expect(stages[0].switchGain).toBeNull();
      stages
        .slice(1)
        .forEach((stage, index) => expect(stage.fromLevel).toBeGreaterThan(stages[index].toLevel));
    },
    ROUTE_TIMEOUT_MS,
  );

  it('para quando o sinal é abortado', async () => {
    const controller = new AbortController();
    const pending = service.build(request(), { signal: controller.signal });
    controller.abort();

    await expect(pending).rejects.toThrow();
  });

  it(
    'avisa o progresso até 100%',
    async () => {
      await defaultRoute();

      // A 1ª passada (amostras) já avisa o progresso, antes da metade.
      expect(progress[0]).toBeLessThan(0.5);
      expect(progress.at(-1)).toBe(1);
    },
    ROUTE_TIMEOUT_MS,
  );

  describe('mudanças de hits dentro da etapa (Sunkern na Pedreira dos Rhyhorn)', () => {
    const SUNKERN: PokemonSetup = {
      name: 'Sunkern',
      level: 34,
      quality: 2.38,
      shiny: true,
      iv: { hp: 31, atk: 28, def: 28, spa: 18, spd: 29, spe: 28 },
    };
    let rhyhornStage: Promise<RouteStage>;
    const stage = () =>
      (rhyhornStage ??= service
        .build(request({ species: species('Sunkern'), setup: SUNKERN, trainerLevel: 284 }))
        .then(({ stages }) => stages.find((entry) => entry.hunt.name === 'Pedreira dos Rhyhorn')!));

    it(
      'aponta o Solar Beam no Nv. 34, porque o jogo passa a usá-lo e os hits caem',
      async () => {
        const solarBeam = (await stage()).hitChanges.find((change) => change.level === 34)!;

        expect(solarBeam.moves).toEqual(['Solar Beam']);
        expect(solarBeam.hitsAfter.min).toBeLessThan(solarBeam.hitsBefore.min);
      },
      ROUTE_TIMEOUT_MS,
    );

    it(
      'não aponta o Double-Edge: Normal não é usado contra o Rhyhorn, a queda vem do nível',
      async () => {
        const { hitChanges } = await stage();

        expect(hitChanges.some((change) => change.moves.includes('Double-Edge'))).toBe(false);
        expect(hitChanges.some((change) => change.moves.length === 0)).toBe(true);
      },
      ROUTE_TIMEOUT_MS,
    );

    it(
      'cada mudança fica dentro da etapa e os hits nunca sobem com o nível',
      async () => {
        const { fromLevel, toLevel, hitChanges } = await stage();

        for (const change of hitChanges) {
          expect(change.level).toBeGreaterThan(fromLevel);
          expect(change.level).toBeLessThanOrEqual(toLevel);
          expect(change.hitsAfter.max).toBeLessThanOrEqual(change.hitsBefore.max);
        }
      },
      ROUTE_TIMEOUT_MS,
    );

    it(
      'gold da etapa: gold/h no início e no fim e o total dos abates da etapa',
      async () => {
        const rhyhorn = await stage();
        const goldKill = goldPerKill(species('Rhyhorn').drops, DATASET.items);
        const kills = Array.from(
          { length: rhyhorn.toLevel - rhyhorn.fromLevel + 1 },
          (_, i) => expToNextLevel(rhyhorn.fromLevel + i) / rhyhorn.hunt.expPerKill,
        ).reduce((total, value) => total + value, 0);

        expect(rhyhorn.goldPerHourStart).toBeCloseTo(
          (goldKill * rhyhorn.expPerHourStart) / rhyhorn.hunt.expPerKill,
          6,
        );
        expect(rhyhorn.goldPerHourEnd).toBeGreaterThan(rhyhorn.goldPerHourStart);
        expect(rhyhorn.goldTotal).toBeCloseTo(goldKill * kills, 0);
      },
      ROUTE_TIMEOUT_MS,
    );
  });
});
