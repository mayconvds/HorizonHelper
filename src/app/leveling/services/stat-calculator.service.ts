import { Injectable } from '@angular/core';
import { COMBAT_RULES, QUALITY_LABELS } from '../models/combat-rules';
import { LevelingSpecies, STAT_IDS, Stats } from '../models/leveling-dataset.model';
import { PokemonSetup } from '../models/pokemon-setup.model';
import { PowerPotential } from '../models/power-potential.model';

/** Atributos, vida e velocidade de ataque, com as fórmulas do jogo. */
@Injectable({ providedIn: 'root' })
export class StatCalculatorService {
  /**
   * Atributos do Pokémon do jogador.
   * Cada um = (base + 2 × IV) × nível ÷ 100 × qualidade^exp, arredondado; shiny multiplica por ∛1,2.
   */
  playerStats(species: LevelingSpecies, setup: PokemonSetup): Stats {
    const stats = this.computeStats(species.base, setup.iv, setup.level, setup.quality);
    return setup.shiny ? this.scale(stats, COMBAT_RULES.shinyFactor) : stats;
  }

  /** Atributos de um selvagem: nível da espécie, IV 16 e qualidade 1. */
  wildStats(species: LevelingSpecies): Stats {
    const { iv, quality } = COMBAT_RULES.wild;
    const ivs = Object.fromEntries(STAT_IDS.map((stat) => [stat, iv])) as Stats;
    return this.computeStats(species.base, ivs, species.huntLevel, quality);
  }

  /** Vida de um selvagem: HP de combate × 5, reduzida nas faixas de nível baixas. */
  wildHp(species: LevelingSpecies): number {
    const { hpMultiplier, levelHp } = COMBAT_RULES.wild;
    const level = species.huntLevel;
    const band = levelHp.find((entry) => level >= entry.minLevel && level <= entry.maxLevel);
    return Math.round(
      this.combatHp(this.wildStats(species)) * hpMultiplier * (band?.multiplier ?? 1),
    );
  }

  /** Vida em combate: atributo HP × 12, com mínimo de 24. */
  combatHp(stats: Stats): number {
    return Math.max(COMBAT_RULES.minCombatHp, Math.round(stats.hp * COMBAT_RULES.combatHpPerHp));
  }

  /** Poder mostrado no jogo: soma dos seis atributos × qualidade. */
  power(stats: Stats, quality: number): number {
    return Math.round(STAT_IDS.reduce((sum, stat) => sum + stats[stat], 0) * quality);
  }

  /** Poder de hoje e com IV e qualidade no máximo, no mesmo nível e com o mesmo shiny. */
  powerPotential(species: LevelingSpecies, setup: PokemonSetup): PowerPotential {
    const { maxIv, maxQuality } = COMBAT_RULES;
    const maxIvs = Object.fromEntries(STAT_IDS.map((stat) => [stat, maxIv])) as Stats;
    const powerOf = (iv: Stats, quality: number) =>
      this.power(this.playerStats(species, { ...setup, iv, quality }), quality);
    return {
      current: powerOf(setup.iv, setup.quality),
      withMaxIv: powerOf(maxIvs, setup.quality),
      withMaxQuality: powerOf(setup.iv, maxQuality),
      max: powerOf(maxIvs, maxQuality),
    };
  }

  /** Tempo entre dois ataques; cai de 1,8 s a 0,9 s conforme a Velocidade chega a 5.000. */
  attackIntervalMs(speed: number): number {
    const { attackIntervalFastestSpe, attackIntervalMinMs, attackIntervalMaxMs } =
      COMBAT_RULES.moves;
    const ratio = Math.min(1, Math.max(0, speed) / attackIntervalFastestSpe);
    return Math.round(attackIntervalMaxMs - (attackIntervalMaxMs - attackIntervalMinMs) * ratio);
  }

  /** Rótulo de qualidade do jogo ("Comum", "Mítica"…). */
  qualityLabel(quality: number): string {
    return (
      QUALITY_LABELS.find((entry) => quality >= entry.min)?.label ?? QUALITY_LABELS.at(-1)!.label
    );
  }

  private computeStats(base: Stats, iv: Stats, level: number, quality: number): Stats {
    const stats = {} as Stats;
    for (const stat of STAT_IDS) {
      const value =
        (level / 100) * (base[stat] + 2 * iv[stat]) * quality ** COMBAT_RULES.statExponent[stat];
      stats[stat] = Math.max(1, Math.round(value));
    }
    return stats;
  }

  private scale(stats: Stats, factor: number): Stats {
    const scaled = {} as Stats;
    for (const stat of STAT_IDS) {
      scaled[stat] = Math.max(1, Math.round(stats[stat] * factor));
    }
    return scaled;
  }
}
