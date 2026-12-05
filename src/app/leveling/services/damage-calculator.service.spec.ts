import { TestBed } from '@angular/core/testing';
import dataset from '../../../../public/data/leveling.json';
import { LevelingDataset } from '../models/leveling-dataset.model';
import { PokemonSetup } from '../models/pokemon-setup.model';
import { DamageCalculatorService } from './damage-calculator.service';
import { HuntRankingService } from './hunt-ranking.service';

const DATASET = dataset as LevelingDataset;
const species = (name: string) => DATASET.species.find((entry) => entry.name === name)!;

const SHINY_CHARIZARD: PokemonSetup = {
  name: 'Charizard',
  level: 392,
  quality: 2.71,
  shiny: true,
  iv: { hp: 23, atk: 32, def: 24, spa: 27, spd: 27, spe: 28 },
};

describe('DamageCalculatorService', () => {
  let damage: DamageCalculatorService;
  let ranking: HuntRankingService;

  beforeEach(() => {
    damage = TestBed.inject(DamageCalculatorService);
    ranking = TestBed.inject(HuntRankingService);
  });

  it('amplifica a vantagem de tipo como o jogo', () => {
    const chart = DATASET.typeChart;
    expect(damage.effectiveness(chart, 'Fogo', ['Gelo'])).toBe(2.5);
    expect(damage.effectiveness(chart, 'Fogo', ['Inseto', 'Planta'])).toBe(5.5);
    expect(damage.effectiveness(chart, 'Fogo', ['Água'])).toBeCloseTo(0.5 / 1.5);
    expect(damage.effectiveness(chart, 'Normal', ['Fantasma'])).toBeCloseTo(0.25 / 1.5);
    expect(damage.effectiveness(chart, 'Fogo', ['Normal'])).toBe(1);
  });

  it('hits por habilidade do Charizard contra o Snorunt da Geleira', () => {
    const attacker = ranking.attacker(DATASET, species('Charizard'), SHINY_CHARIZARD);
    const snorunt = ranking.wild(species('Snorunt'));
    const hits = Object.fromEntries(
      damage
        .skillHits(DATASET.typeChart, attacker, snorunt)
        .map((skill) => [skill.move.name, `${skill.hitsMin}-${skill.hitsMax}`]),
    );

    expect(hits).toMatchObject({
      Inferno: '1-1',
      'Heat Wave': '1-1',
      'Flare Blitz': '1-1',
      Flamethrower: '1-2',
      'Fire Fang': '2-2',
      'Dragon Claw': '5-5',
      Scratch: '9-10',
    });
  });

  it('a rotação usa um golpe que mata o Snorunt em 1 hit', () => {
    const attacker = ranking.attacker(DATASET, species('Charizard'), SHINY_CHARIZARD);
    const result = damage.simulateKill(
      DATASET.typeChart,
      attacker,
      ranking.wild(species('Snorunt')),
      0.85,
    );

    expect(result.hits).toBe(1);
    expect(result.mainEffectiveness).toBe(2.5);
    expect(result.timeMs).toBe(1498);
  });

  it('com uma habilidade só, espera a recarga dela entre os hits', () => {
    const attacker = ranking.attacker(DATASET, species('Charizard'), SHINY_CHARIZARD);
    const scratchOnly = {
      ...attacker,
      moves: attacker.moves.filter((move) => move.name === 'Scratch'),
    };
    const result = damage.simulateKill(
      DATASET.typeChart,
      scratchOnly,
      ranking.wild(species('Snorunt')),
      0.85,
    );

    expect(result.hits).toBe(10);
    // 9 esperas de 2,25 s (recarga do Scratch) + o intervalo depois do abate.
    expect(result.timeMs).toBe(9 * 2250 + 1498);
  });
});
