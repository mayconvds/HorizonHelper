import { TestBed } from '@angular/core/testing';
import dataset from '../../../../public/data/leveling.json';
import { HuntRankingOptions, HuntRankingService } from './hunt-ranking.service';
import { LevelingDataset } from '../models/leveling-dataset.model';
import { PokemonSetup } from '../models/pokemon-setup.model';

const DATASET = dataset as LevelingDataset;
const species = (name: string) => DATASET.species.find((entry) => entry.name === name)!;

const SHINY_CHARIZARD: PokemonSetup = {
  name: 'Charizard',
  level: 392,
  quality: 2.71,
  shiny: true,
  iv: { hp: 23, atk: 32, def: 24, spa: 27, spd: 27, spe: 28 },
};
const ALL_REGIONS: HuntRankingOptions = { trainerLevel: 434, skillId: '', region: '' };

describe('HuntRankingService', () => {
  let ranking: HuntRankingService;
  const rank = (options: HuntRankingOptions) =>
    ranking.rank(
      DATASET,
      ranking.attacker(DATASET, species('Charizard'), SHINY_CHARIZARD),
      options,
    );

  beforeEach(() => {
    ranking = TestBed.inject(HuntRankingService);
  });

  it('só entram hunts liberadas para o nível do treinador', () => {
    const results = rank(ALL_REGIONS);

    expect(results).toHaveLength(313);
    expect(results.every((result) => result.hunt.unlockLevel <= 434)).toBe(true);
  });

  it('Geleira dos Snorunt: 1 hit, 1.029 abates/h e EXP com e sem VIP', () => {
    const snorunt = rank(ALL_REGIONS).find((result) => result.hunt.name === 'Geleira dos Snorunt')!;

    expect(snorunt).toMatchObject({
      wildHp: 14760,
      hitsMin: 1,
      hitsMax: 1,
      killsPerHour: 1029,
      expPerKill: 5134,
      expPerKillVip: 7701,
      expPerHour: 5283705,
      expPerHourVip: 7925557,
    });
  });

  it('por EXP/h, a Floresta dos Wurmple fica em 1º', () => {
    const sorted = ranking.sort(rank(ALL_REGIONS), 'exp');

    expect(sorted[0].hunt.name).toBe('Floresta dos Wurmple');
  });

  it('por menos hits, a lista começa pelos de 1 hit e termina pelos mais lentos', () => {
    const sorted = ranking.sort(rank(ALL_REGIONS), 'hits');

    expect(sorted[0].hitsMax).toBe(1);
    expect(sorted.at(-1)!.hitsMax).toBeGreaterThan(sorted[0].hitsMax);
  });

  it('filtra pela região', () => {
    const johto = rank({ ...ALL_REGIONS, region: 'Johto' });

    expect(johto.length).toBeGreaterThan(0);
    expect(johto.every((result) => result.hunt.region === 'Johto')).toBe(true);
  });

  it('com uma habilidade escolhida, o ranking usa só ela', () => {
    const scratch = rank({ ...ALL_REGIONS, skillId: 'scratch' });
    const snorunt = scratch.find((result) => result.hunt.name === 'Geleira dos Snorunt')!;

    expect(snorunt.hitsMax).toBe(10);
    expect(snorunt.mainMove.name).toBe('Scratch');
  });

  it('habilidade que o Pokémon não tem no nível devolve lista vazia', () => {
    expect(rank({ ...ALL_REGIONS, skillId: 'hyper-beam' })).toEqual([]);
  });
});
