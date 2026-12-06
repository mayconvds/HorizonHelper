import { TestBed } from '@angular/core/testing';
import dataset from '../../../../public/data/leveling.json';
import { ActiveMove, Attacker, Defender, KillSimulation } from '../models/hunt-result.model';
import { LevelingDataset } from '../models/leveling-dataset.model';
import { PokemonSetup } from '../models/pokemon-setup.model';
import { DamageCalculatorService } from './damage-calculator.service';
import { HuntRankingService } from './hunt-ranking.service';
import { StatCalculatorService } from './stat-calculator.service';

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
    // 1.498 ms da fórmula sobem para o tick de 250 ms do servidor.
    expect(result.timeMs).toBe(1500);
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
    // 9 esperas de 2,25 s (recarga do Scratch) + o intervalo depois do abate, já no tick.
    expect(result.timeMs).toBe(9 * 2250 + 1500);
  });

  describe('simulateKill', () => {
    const SLOW_SUNKERN: PokemonSetup = {
      name: 'Sunkern',
      level: 28,
      quality: 2.38,
      shiny: true,
      iv: { hp: 31, atk: 28, def: 28, spa: 18, spd: 29, spe: 28 },
    };

    /**
     * Cópia do laço antigo: recalcula a escolha do golpe a cada hit. É a referência de resultado.
     * Só ganhou o tick de 250 ms do servidor, que vale para os dois.
     */
    function referenceSimulateKill(
      attacker: Attacker,
      defender: Defender,
      randomFactor: number,
    ): KillSimulation {
      const chart = DATASET.typeChart;
      const classOf = (move: ActiveMove) => {
        const value = damage.effectiveness(chart, move.type, defender.types);
        return value > 1 ? 0 : value === 1 ? 1 : 2;
      };
      const toTick = (ms: number) => Math.ceil(ms / 250) * 250;
      const interval = toTick(
        TestBed.inject(StatCalculatorService).attackIntervalMs(attacker.stats.spe),
      );
      const readyAt = new Map<string, number>();
      const uses = new Map<string, number>();
      let hp = defender.hp;
      let now = 0;
      let hits = 0;
      while (hp > 0 && hits < 5000) {
        const ready = attacker.moves.filter((move) => (readyAt.get(move.id) ?? 0) <= now);
        if (!ready.length) {
          now = toTick(Math.min(...attacker.moves.map((move) => readyAt.get(move.id) ?? now)));
          continue;
        }
        let best = ready[0];
        let bestClass = 3;
        let bestDamage = -1;
        for (const move of ready) {
          const moveClass = classOf(move);
          const raw = damage.rawDamage(chart, attacker, defender, move);
          if (moveClass < bestClass || (moveClass === bestClass && raw > bestDamage)) {
            [best, bestClass, bestDamage] = [move, moveClass, raw];
          }
        }
        hp -= damage.hitDamage(chart, attacker, defender, best, randomFactor);
        hits++;
        uses.set(best.id, (uses.get(best.id) ?? 0) + 1);
        readyAt.set(best.id, now + best.cooldownMs);
        if (hp > 0) {
          now += interval;
        }
      }
      const mainId = [...uses.entries()].sort((a, b) => b[1] - a[1])[0][0];
      const mainMove = attacker.moves.find((move) => move.id === mainId)!;
      return {
        hits,
        timeMs: now + interval,
        mainMove,
        mainEffectiveness: damage.effectiveness(chart, mainMove.type, defender.types),
      };
    }

    const defenders = () =>
      DATASET.hunts.map((hunt) =>
        ranking.wild(DATASET.species.find((entry) => entry.id === hunt.speciesId)!),
      );

    it.each([
      ['Charizard shiny Nv. 392', 'Charizard', SHINY_CHARIZARD],
      ['Sunkern Nv. 28 (lutas longas)', 'Sunkern', SLOW_SUNKERN],
    ])(
      'dá o mesmo resultado que o laço antigo em todas as hunts: %s',
      (_label, name, setup) => {
        const attacker = ranking.attacker(DATASET, species(name), setup);
        for (const defender of defenders()) {
          for (const randomFactor of [0.85, 1]) {
            const actual = damage.simulateKill(DATASET.typeChart, attacker, defender, randomFactor);
            const expected = referenceSimulateKill(attacker, defender, randomFactor);
            expect({ ...actual, mainMove: actual.mainMove.id }).toEqual({
              ...expected,
              mainMove: expected.mainMove.id,
            });
          }
        }
      },
      60_000,
    );

    it('com uma habilidade só, também dá o mesmo resultado', () => {
      const full = ranking.attacker(DATASET, species('Charizard'), SHINY_CHARIZARD);
      const attacker = { ...full, moves: full.moves.slice(0, 1) };
      for (const defender of defenders().slice(0, 80)) {
        const actual = damage.simulateKill(DATASET.typeChart, attacker, defender, 0.85);
        const expected = referenceSimulateKill(attacker, defender, 0.85);
        expect(actual.hits).toBe(expected.hits);
        expect(actual.timeMs).toBe(expected.timeMs);
      }
    });

    it('calcula o dano de cada golpe uma vez por luta, não a cada hit', () => {
      const attacker = ranking.attacker(DATASET, species('Sunkern'), SLOW_SUNKERN);
      const defender = ranking.wild(species('Snorunt'));
      const rawDamage = vi.spyOn(damage, 'rawDamage');

      const result = damage.simulateKill(DATASET.typeChart, attacker, defender, 0.85);

      expect(result.hits).toBeGreaterThan(100);
      // um rawDamage para ordenar e outro dentro do hitDamage, por golpe
      expect(rawDamage.mock.calls.length).toBeLessThanOrEqual(attacker.moves.length * 2);
    });
  });

  /** Sunkern medido no jogo em 06/12/2026 na Pedreira dos Rhyhorn (Rhyhorn Nv. 30, 1.224 de vida). */
  describe('simulateHunt', () => {
    const GAME_SUNKERN: PokemonSetup = {
      name: 'Sunkern',
      level: 31,
      quality: 2.38,
      shiny: true,
      iv: { hp: 31, atk: 28, def: 28, spa: 18, spd: 29, spe: 28 },
    };
    const hunt = (approachMs: number) =>
      damage.simulateHunt(
        DATASET.typeChart,
        ranking.attacker(DATASET, species('Sunkern'), GAME_SUNKERN),
        ranking.wild(species('Rhyhorn')),
        0.85,
        approachMs,
      );

    it('os golpes saem no tick de 250 ms do servidor: 1.788 ms viram 2.000 ms', () => {
      const attacker = ranking.attacker(DATASET, species('Sunkern'), GAME_SUNKERN);
      const fight = damage.simulateKill(
        DATASET.typeChart,
        attacker,
        ranking.wild(species('Rhyhorn')),
        0.85,
      );

      expect(fight.hits).toBe(3);
      expect(fight.timeMs).toBe(3 * 2000);
    });

    it('a recarga passa de uma luta para a outra: com o próximo selvagem ao alcance, leva 4 hits', () => {
      const close = hunt(0);

      // A 1ª luta começa com tudo pronto (Giga, Mega, Giga); as seguintes, sem o Giga Drain.
      expect(close.hitsMin).toBe(3);
      expect(close.hitsMax).toBe(4);
    });

    it('com 2 s até o próximo selvagem, o Giga Drain volta a tempo: 3 hits e 8 s por abate', () => {
      const paced = hunt(2000);

      expect(paced.hitsMin).toBe(3);
      expect(paced.hitsMax).toBe(3);
      expect(paced.killTimeMs).toBe(8000);
      expect(paced.mainMove.id).toBe('giga-drain');
    });
  });
});
