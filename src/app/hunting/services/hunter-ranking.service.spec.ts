import { TestBed } from '@angular/core/testing';
import dataset from '../../../../public/data/leveling.json';
import { LevelingDataset } from '../../leveling/models/leveling-dataset.model';
import { HunterRankingService } from './hunter-ranking.service';

const DATASET = dataset as LevelingDataset;
const species = (name: string) => DATASET.species.find((entry) => entry.name === name)!;

describe('HunterRankingService', () => {
  let service: HunterRankingService;

  beforeEach(() => {
    service = TestBed.inject(HunterRankingService);
  });

  it('Breloom aparece na Floresta dos Breloom, em Hoenn, liberada no treinador Nv. 500', () => {
    expect(service.huntsOf(DATASET, species('Breloom'))).toEqual([
      {
        id: 'breloom',
        name: 'Floresta dos Breloom',
        region: 'Hoenn',
        unlockLevel: 500,
        speciesId: 286,
        expPerKill: 7315,
      },
    ]);
  });

  it('quem aparece em duas hunts traz as duas, a que libera antes primeiro e depois pelo nome', () => {
    expect(service.huntsOf(DATASET, species('Burmy')).map((hunt) => hunt.name)).toEqual([
      'Bosque dos Burmy',
      'Colmeia dos Burmy',
    ]);
  });

  it('quem não aparece em nenhuma hunt fica sem mapa', () => {
    expect(service.huntsOf(DATASET, species('Ditto'))).toEqual([]);
  });

  it('compara as 649 espécies, da luta mais curta para a mais longa', () => {
    const results = service.rank(DATASET, species('Breloom'));

    expect(results).toHaveLength(649);
    expect(results.every((result, i) => i === 0 || results[i - 1].timeMs <= result.timeMs)).toBe(
      true,
    );
  });

  it('contra o Breloom, o Rayquaza com Hurricane super efetivo é o melhor', () => {
    const [best, ...rest] = service.rank(DATASET, species('Breloom'));

    expect(best.species.name).toBe('Rayquaza');
    expect(best.mainMove.name).toBe('Hurricane');
    expect(best.mainEffectiveness).toBe(5.5);
    // Com o tick de 250 ms, Moltres e Ho-oh empatam em tempo e hits (a Pokédex desempata) e
    // passam Archeops e Tornadus.
    expect(rest.slice(0, 4).map((result) => result.species.name)).toEqual([
      'Moltres',
      'Ho-oh',
      'Archeops',
      'Tornadus',
    ]);
  });

  it('contra o Snorunt, ganha um lutador: Conkeldurr com Focus Punch', () => {
    const [best] = service.rank(DATASET, species('Snorunt'));

    expect(best.species.name).toBe('Conkeldurr');
    expect(best.mainMove.name).toBe('Focus Punch');
  });
});
