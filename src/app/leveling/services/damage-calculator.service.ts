import { Injectable, inject } from '@angular/core';
import { COMBAT_RULES } from '../models/combat-rules';
import {
  ActiveMove,
  Attacker,
  Defender,
  HuntSimulation,
  KillSimulation,
  SkillHits,
} from '../models/hunt-result.model';
import { StatCalculatorService } from './stat-calculator.service';

/** Classe de efetividade que o jogo usa para escolher o golpe: super efetivo vem primeiro. */
const EFFECTIVENESS_CLASS = { super: 0, neutral: 1, resisted: 2 } as const;

/** Limite de segurança da simulação; nenhuma luta real chega perto. */
const MAX_SIMULATED_HITS = 5000;

/** Lutas seguidas simuladas numa hunt: o bastante para a recarga dos golpes entrar em regime. */
const MAX_SIMULATED_FIGHTS = 20;

/** Hits somados que encerram as lutas seguidas: lutas longas já gastam toda a recarga sozinhas. */
const HUNT_HIT_BUDGET = 200;

/** Recarga e usos de cada golpe (na ordem de `MoveOption`) e o instante do próximo ataque. */
interface FightState {
  readyAt: number[];
  uses: number[];
  now: number;
}

/** O que não muda durante uma luta para cada golpe: calculado uma vez, usado a cada hit. */
interface MoveOption {
  move: ActiveMove;
  /** Classe de efetividade (menor = preferido), como o jogo escolhe o golpe. */
  preference: number;
  /** Dano antes do fator aleatório; desempata golpes da mesma classe. */
  rawDamage: number;
  /** Dano final de um hit com o fator aleatório da luta. */
  damage: number;
}

/** Dano e hits para matar, com a fórmula e a escolha de golpe do jogo (sem crítico). */
@Injectable({ providedIn: 'root' })
export class DamageCalculatorService {
  private readonly stats = inject(StatCalculatorService);

  /**
   * Multiplicador de tipo já amplificado: ×2 vira ×2,5, ×4 vira ×5,5, resistência ÷ 1,5 e
   * imunidade conta como ×0,25 antes da divisão.
   */
  effectiveness(
    typeChart: Record<string, Record<string, number>>,
    moveType: string,
    defenderTypes: readonly string[],
  ): number {
    const { typeAmplification, immuneRawMultiplier } = COMBAT_RULES.damage;
    const raw = defenderTypes.reduce(
      (product, type) => product * (typeChart[moveType]?.[type] ?? 1),
      1,
    );
    const value = raw === 0 ? immuneRawMultiplier : raw;
    if (value > 1) {
      return 1 + typeAmplification * (value - 1);
    }
    return value < 1 ? value / typeAmplification : value;
  }

  /**
   * Dano de um hit antes do fator aleatório e da escala de selvagem:
   * ((2 × nível ÷ 5 + 2) × poder × Ataque ÷ Defesa ÷ 50 + 2) × STAB × tipo × vantagem de nível.
   */
  rawDamage(
    typeChart: Record<string, Record<string, number>>,
    attacker: Attacker,
    defender: Defender,
    move: ActiveMove,
  ): number {
    const damage = COMBAT_RULES.damage;
    const physical = move.category === 'PHYSICAL';
    const attack = physical ? attacker.stats.atk : attacker.stats.spa;
    const defense = physical ? defender.stats.def : defender.stats.spd;
    const base =
      (((2 * attacker.level) / 5 + 2) * move.power * (attack / Math.max(1, defense))) / 50 + 2;
    const stab = attacker.types.includes(move.type) ? damage.stab : 1;
    const levelAdvantage = Math.min(
      damage.levelAdvantageMax,
      Math.max(
        damage.levelAdvantageMin,
        1 + damage.levelAdvantagePerLevel * (attacker.level - defender.level),
      ),
    );
    return base * stab * this.effectiveness(typeChart, move.type, defender.types) * levelAdvantage;
  }

  /** Dano final de um hit num selvagem, com o fator aleatório informado (0,85 a 1). */
  hitDamage(
    typeChart: Record<string, Record<string, number>>,
    attacker: Attacker,
    defender: Defender,
    move: ActiveMove,
    randomFactor: number,
  ): number {
    const scale = COMBAT_RULES.damage.playerDamageScale / COMBAT_RULES.wild.defenseMultiplier;
    return Math.max(
      1,
      Math.round(this.rawDamage(typeChart, attacker, defender, move) * randomFactor * scale),
    );
  }

  /** Hits para matar com cada habilidade sozinha, da que precisa de menos para a que precisa de mais. */
  skillHits(
    typeChart: Record<string, Record<string, number>>,
    attacker: Attacker,
    defender: Defender,
  ): SkillHits[] {
    return attacker.moves
      .map((move) => ({
        move,
        effectiveness: this.effectiveness(typeChart, move.type, defender.types),
        hitsMin: Math.ceil(defender.hp / this.hitDamage(typeChart, attacker, defender, move, 1)),
        hitsMax: Math.ceil(
          defender.hp /
            this.hitDamage(typeChart, attacker, defender, move, COMBAT_RULES.damage.randomMin),
        ),
      }))
      .sort((a, b) => a.hitsMax - b.hitsMax || a.hitsMin - b.hitsMin);
  }

  /**
   * Simula uma luta só, com todos os golpes prontos: a cada ataque usa o golpe pronto mais
   * efetivo (e, no empate, o de maior dano) e respeita a recarga de cada golpe. Sem crítico.
   * `timeMs` vai do 1º hit até o próximo ataque depois do abate.
   */
  simulateKill(
    typeChart: Record<string, Record<string, number>>,
    attacker: Attacker,
    defender: Defender,
    randomFactor: number,
  ): KillSimulation {
    const options = this.moveOptions(typeChart, attacker, defender, randomFactor);
    const interval = this.attackIntervalMs(attacker);
    const state = this.freshState(options);
    const hits = this.fight(state, options, defender.hp, interval);
    const mainMove = this.mainMove(state, options);
    return {
      hits,
      timeMs: state.now + interval,
      mainMove,
      mainEffectiveness: this.effectiveness(typeChart, mainMove.type, defender.types),
    };
  }

  /**
   * Várias lutas seguidas na mesma hunt, como o jogo faz: a recarga dos golpes continua de uma
   * luta para a outra. Depois de cada abate o próximo ataque sai após o intervalo de ataque mais
   * `approachMs` (tempo para chegar ao próximo selvagem; 0 = ele já está ao alcance).
   *
   * @returns Menos e mais hits entre as lutas e o tempo médio por abate (do 1º hit de uma luta
   * ao 1º hit da seguinte).
   */
  simulateHunt(
    typeChart: Record<string, Record<string, number>>,
    attacker: Attacker,
    defender: Defender,
    randomFactor: number,
    approachMs: number,
  ): HuntSimulation {
    const options = this.moveOptions(typeChart, attacker, defender, randomFactor);
    const interval = this.attackIntervalMs(attacker);
    const state = this.freshState(options);
    const hitsPerFight: number[] = [];
    let totalHits = 0;
    while (hitsPerFight.length < MAX_SIMULATED_FIGHTS && totalHits < HUNT_HIT_BUDGET) {
      const hits = this.fight(state, options, defender.hp, interval);
      hitsPerFight.push(hits);
      totalHits += hits;
      state.now += interval + approachMs;
    }
    const mainMove = this.mainMove(state, options);
    return {
      hitsMin: Math.min(...hitsPerFight),
      hitsMax: Math.max(...hitsPerFight),
      killTimeMs: state.now / hitsPerFight.length,
      mainMove,
      mainEffectiveness: this.effectiveness(typeChart, mainMove.type, defender.types),
    };
  }

  /**
   * Intervalo de ataque como sai no jogo: o servidor só age a cada tick de 250 ms, então o
   * intervalo da fórmula sobe até o próximo tick (1.788 ms viram 2.000 ms, medido em 06/12/2026).
   */
  private attackIntervalMs(attacker: Attacker): number {
    return this.toTick(this.stats.attackIntervalMs(attacker.stats.spe));
  }

  private toTick(ms: number): number {
    const { tickMs } = COMBAT_RULES;
    return Math.ceil(ms / tickMs) * tickMs;
  }

  private freshState(options: readonly MoveOption[]): FightState {
    return { readyAt: options.map(() => 0), uses: options.map(() => 0), now: 0 };
  }

  /**
   * Uma luta até o selvagem cair, a partir do estado atual da recarga. Dano e preferência de cada
   * golpe vêm prontos de `moveOptions`: recalculá-los a cada hit travava a tela em lutas longas.
   * Termina com `state.now` no instante do hit que matou.
   *
   * @returns Hits da luta.
   */
  private fight(
    state: FightState,
    options: readonly MoveOption[],
    hp: number,
    interval: number,
  ): number {
    let hits = 0;
    while (hp > 0 && hits < MAX_SIMULATED_HITS) {
      const next = state.readyAt.findIndex((time) => time <= state.now);
      if (next < 0) {
        state.now = this.toTick(Math.min(...state.readyAt));
        continue;
      }
      hp -= options[next].damage;
      hits++;
      state.uses[next]++;
      state.readyAt[next] = state.now + options[next].move.cooldownMs;
      if (hp > 0) {
        state.now += interval;
      }
    }
    return hits;
  }

  /** Golpe mais usado; empate fica com o de maior preferência, que é também o usado primeiro. */
  private mainMove(state: FightState, options: readonly MoveOption[]): ActiveMove {
    return options[state.uses.indexOf(Math.max(...state.uses))].move;
  }

  /**
   * Golpes na ordem de preferência do jogo: mais efetivo primeiro e, na mesma classe, maior dano.
   * O sort é estável, então empate total mantém a ordem de `attacker.moves`, como antes.
   */
  private moveOptions(
    typeChart: Record<string, Record<string, number>>,
    attacker: Attacker,
    defender: Defender,
    randomFactor: number,
  ): MoveOption[] {
    return attacker.moves
      .map((move) => ({
        move,
        preference: this.effectivenessClass(typeChart, move, defender),
        rawDamage: this.rawDamage(typeChart, attacker, defender, move),
        damage: this.hitDamage(typeChart, attacker, defender, move, randomFactor),
      }))
      .sort((a, b) => a.preference - b.preference || b.rawDamage - a.rawDamage);
  }

  private effectivenessClass(
    typeChart: Record<string, Record<string, number>>,
    move: ActiveMove,
    defender: Defender,
  ): number {
    const value = this.effectiveness(typeChart, move.type, defender.types);
    if (value > 1) {
      return EFFECTIVENESS_CLASS.super;
    }
    return value === 1 ? EFFECTIVENESS_CLASS.neutral : EFFECTIVENESS_CLASS.resisted;
  }
}
