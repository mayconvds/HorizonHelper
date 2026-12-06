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

  it('Geleira dos Snorunt: 1 a 2 hits, 1.029 abates/h e EXP com e sem VIP', () => {
    const snorunt = rank(ALL_REGIONS).find((result) => result.hunt.name === 'Geleira dos Snorunt')!;

    expect(snorunt).toMatchObject({
      wildHp: 14760,
      hitsMin: 1,
      // 2 hits quando o próximo Snorunt já está ao alcance e o melhor golpe ainda recarrega.
      hitsMax: 2,
      killsPerHour: 1029,
      expPerKill: 5134,
      expPerKillVip: 7701,
      expPerHour: 5280686,
      expPerHourVip: 7921029,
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

  it('Pedreira dos Rhyhorn com o Sunkern Nv. 31: 3–4 hits e 450 abates/h, como medido no jogo', () => {
    const sunkern: PokemonSetup = {
      name: 'Sunkern',
      level: 31,
      quality: 2.38,
      shiny: true,
      iv: { hp: 31, atk: 28, def: 28, spa: 18, spd: 29, spe: 28 },
    };
    const results = ranking.rank(DATASET, ranking.attacker(DATASET, species('Sunkern'), sunkern), {
      trainerLevel: 284,
      skillId: '',
      region: '',
    });
    const rhyhorn = results.find((result) => result.hunt.name === 'Pedreira dos Rhyhorn')!;

    // No jogo: 2 a 3 hits (com crítico) e 457 abates/h; 4 hits quando o Giga Drain está em recarga.
    expect(rhyhorn).toMatchObject({ hitsMin: 3, hitsMax: 4, killsPerHour: 450 });
  });

  it('huntResult dá a mesma linha do ranking para uma hunt só', () => {
    const attacker = ranking.attacker(DATASET, species('Charizard'), SHINY_CHARIZARD);
    const fromRank = rank(ALL_REGIONS).find(
      (result) => result.hunt.name === 'Geleira dos Snorunt',
    )!;

    expect(ranking.huntResult(DATASET, attacker, fromRank.hunt)).toEqual(fromRank);
  });

  it('huntResult devolve null sem o golpe escolhido', () => {
    const attacker = ranking.attacker(DATASET, species('Charizard'), SHINY_CHARIZARD);
    const hunt = DATASET.hunts.find((entry) => entry.name === 'Geleira dos Snorunt')!;

    expect(ranking.huntResult(DATASET, attacker, hunt, 'hyper-beam')).toBeNull();
  });

  it('Pedreira dos Rhyhorn com o Sunkern Nv. 31: $70 por abate e $31.576 por hora', () => {
    const sunkern: PokemonSetup = {
      name: 'Sunkern',
      level: 31,
      quality: 2.38,
      shiny: true,
      iv: { hp: 31, atk: 28, def: 28, spa: 18, spd: 29, spe: 28 },
    };
    const rhyhorn = ranking
      .rank(DATASET, ranking.attacker(DATASET, species('Sunkern'), sunkern), {
        trainerLevel: 284,
        skillId: '',
        region: '',
      })
      .find((result) => result.hunt.name === 'Pedreira dos Rhyhorn')!;

    // 70,1684 × 450 abates/h
    expect(rhyhorn).toMatchObject({ goldPerKill: 70, goldPerHour: 31576 });
  });

  it('por gold/h, a lista começa pela hunt que mais rende gold', () => {
    const sorted = ranking.sort(rank(ALL_REGIONS), 'gold');

    expect(sorted[0].goldPerHour).toBe(Math.max(...sorted.map((result) => result.goldPerHour)));
  });
});
