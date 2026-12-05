import { Injectable, inject } from '@angular/core';
import { COMBAT_RULES } from '../models/combat-rules';
import {
  ActiveMove,
  Attacker,
  Defender,
  KillSimulation,
  SkillHits,
} from '../models/hunt-result.model';
import { StatCalculatorService } from './stat-calculator.service';

/** Classe de efetividade que o jogo usa para escolher o golpe: super efetivo vem primeiro. */
const EFFECTIVENESS_CLASS = { super: 0, neutral: 1, resisted: 2 } as const;

/** Limite de segurança da simulação; nenhuma luta real chega perto. */
const MAX_SIMULATED_HITS = 5000;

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
   * Simula a luta até o selvagem cair: a cada ataque usa o golpe pronto mais efetivo (e, no
   * empate, o de maior dano) e respeita a recarga de cada golpe. Sem crítico.
   */
  simulateKill(
    typeChart: Record<string, Record<string, number>>,
    attacker: Attacker,
    defender: Defender,
    randomFactor: number,
  ): KillSimulation {
    const interval = this.stats.attackIntervalMs(attacker.stats.spe);
    const readyAt = new Map<string, number>();
    const uses = new Map<string, number>();
    let hp = defender.hp;
    let now = 0;
    let hits = 0;
    while (hp > 0 && hits < MAX_SIMULATED_HITS) {
      const ready = attacker.moves.filter((move) => (readyAt.get(move.id) ?? 0) <= now);
      if (!ready.length) {
        now = Math.min(...attacker.moves.map((move) => readyAt.get(move.id) ?? now));
        continue;
      }
      const move = this.pickMove(typeChart, attacker, defender, ready);
      hp -= this.hitDamage(typeChart, attacker, defender, move, randomFactor);
      hits++;
      uses.set(move.id, (uses.get(move.id) ?? 0) + 1);
      readyAt.set(move.id, now + move.cooldownMs);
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
      mainEffectiveness: this.effectiveness(typeChart, mainMove.type, defender.types),
    };
  }

  private pickMove(
    typeChart: Record<string, Record<string, number>>,
    attacker: Attacker,
    defender: Defender,
    ready: ActiveMove[],
  ): ActiveMove {
    let best = ready[0];
    let bestClass: number = EFFECTIVENESS_CLASS.resisted + 1;
    let bestDamage = -1;
    for (const move of ready) {
      const moveClass = this.effectivenessClass(typeChart, move, defender);
      const damage = this.rawDamage(typeChart, attacker, defender, move);
      if (moveClass < bestClass || (moveClass === bestClass && damage > bestDamage)) {
        [best, bestClass, bestDamage] = [move, moveClass, damage];
      }
    }
    return best;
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
