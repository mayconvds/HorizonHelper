import { TestBed } from '@angular/core/testing';
import dataset from '../../../../public/data/leveling.json';
import { LevelingDataset } from '../models/leveling-dataset.model';
import { PokemonSetup } from '../models/pokemon-setup.model';
import { StatCalculatorService } from './stat-calculator.service';

const DATASET = dataset as LevelingDataset;
const species = (name: string) => DATASET.species.find((entry) => entry.name === name)!;

/** Charizard do usuário, conferido com a tela do jogo em 05/12/2026. */
const SHINY_CHARIZARD: PokemonSetup = {
  name: 'Charizard',
  level: 392,
  quality: 2.71,
  shiny: true,
  iv: { hp: 23, atk: 32, def: 24, spa: 27, spd: 27, spe: 28 },
};

describe('StatCalculatorService', () => {
  let calculator: StatCalculatorService;

  beforeEach(() => {
    calculator = TestBed.inject(StatCalculatorService);
  });

  it('calcula os atributos do Charizard shiny como o jogo (até 3 pontos, qualidade arredondada)', () => {
    const stats = calculator.playerStats(species('Charizard'), SHINY_CHARIZARD);
    const game = { hp: 1329, atk: 1367, def: 1164, spa: 1505, spd: 1284, spe: 1673 };

    for (const [stat, value] of Object.entries(game)) {
      expect(Math.abs(stats[stat as keyof typeof game] - value)).toBeLessThanOrEqual(3);
    }
  });

  it('o shiny multiplica cada atributo por ∛1,2', () => {
    const normal = calculator.playerStats(species('Charizard'), {
      ...SHINY_CHARIZARD,
      shiny: false,
    });
    const shiny = calculator.playerStats(species('Charizard'), SHINY_CHARIZARD);

    expect(normal.atk).toBe(1288);
    expect(shiny.atk).toBe(Math.round(1288 * Math.cbrt(1.2)));
  });

  it('vida do selvagem: Snorunt nível 300 tem 14.760', () => {
    expect(calculator.wildHp(species('Snorunt'))).toBe(14760);
  });

  it('aplica a redução de vida das faixas de nível baixas', () => {
    expect(calculator.wildHp(species('Bellsprout'))).toBe(102);
    expect(calculator.wildHp(species('Pikachu'))).toBe(2400);
  });

  it('intervalo entre ataques cai com a Velocidade', () => {
    expect(calculator.attackIntervalMs(0)).toBe(1800);
    expect(calculator.attackIntervalMs(1676)).toBe(1498);
    expect(calculator.attackIntervalMs(9000)).toBe(900);
  });

  it('poder é a soma dos atributos vezes a qualidade', () => {
    const stats = { hp: 10, atk: 10, def: 10, spa: 10, spd: 10, spe: 10 };
    expect(calculator.power(stats, 2)).toBe(120);
  });

  it('poder da Jynx shiny bate com o jogo: 15.675 (conferido em 06/12/2026)', () => {
    const jynx: PokemonSetup = {
      name: 'Jynx',
      level: 379,
      quality: 2.448,
      shiny: true,
      iv: { hp: 28, atk: 23, def: 17, spa: 16, spd: 26, spe: 31 },
    };
    const stats = calculator.playerStats(species('Jynx'), jynx);

    expect(stats).toEqual({ hp: 1140, atk: 792, def: 569, spa: 1211, spd: 1211, spe: 1480 });
    expect(calculator.power(stats, jynx.quality)).toBe(15675);
  });

  it('potencial de poder: IV 32, qualidade 4,00 e os dois, no mesmo nível', () => {
    const torterra: PokemonSetup = {
      name: 'Torterra',
      level: 682,
      quality: 2.64,
      shiny: true,
      iv: { hp: 16, atk: 22, def: 18, spa: 20, spd: 20, spe: 20 },
    };

    expect(calculator.powerPotential(species('Torterra'), torterra)).toEqual({
      current: 32942,
      withMaxIv: 39629,
      withMaxQuality: 71060,
      max: 85548,
    });
  });

  it('rótulos de qualidade seguem as faixas do jogo', () => {
    expect(calculator.qualityLabel(0.9)).toBe('Fraca');
    expect(calculator.qualityLabel(1)).toBe('Comum');
    expect(calculator.qualityLabel(1.35)).toBe('Rara');
    expect(calculator.qualityLabel(2.71)).toBe('Mítica');
  });
});
