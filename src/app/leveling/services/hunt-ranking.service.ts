import { Injectable, inject } from '@angular/core';
import { COMBAT_RULES } from '../models/combat-rules';
import {
  Attacker,
  Defender,
  HuntResult,
  HuntSortId,
  KillRate,
  RegionFilter,
} from '../models/hunt-result.model';
import { LevelingDataset, LevelingSpecies } from '../models/leveling-dataset.model';
import { PokemonSetup } from '../models/pokemon-setup.model';
import { DamageCalculatorService } from './damage-calculator.service';
import { MoveSetService } from './move-set.service';
import { StatCalculatorService } from './stat-calculator.service';

export const HOUR_MS = 3_600_000;

export interface HuntRankingOptions {
  trainerLevel: number;
  /** Id do golpe usado sozinho; vazio = rotação automática do jogo. */
  skillId: string;
  region: RegionFilter;
}

/** Comparadores de cada ordenação; empates caem no próximo critério. */
const SORT_COMPARATORS: Record<HuntSortId, (a: HuntResult, b: HuntResult) => number> = {
  exp: (a, b) => b.expPerHour - a.expPerHour || a.hitsMax - b.hitsMax,
  hits: (a, b) => a.hitsMax - b.hitsMax || a.hitsMin - b.hitsMin || b.expPerHour - a.expPerHour,
  kills: (a, b) => b.killsPerHour - a.killsPerHour || b.expPerHour - a.expPerHour,
};

/** Monta o ranking de hunts para um Pokémon: hits, abates e EXP por hora em cada uma. */
@Injectable({ providedIn: 'root' })
export class HuntRankingService {
  private readonly stats = inject(StatCalculatorService);
  private readonly moveSet = inject(MoveSetService);
  private readonly damage = inject(DamageCalculatorService);

  /** O Pokémon do jogador pronto para lutar: atributos e golpes ativos no nível. */
  attacker(dataset: LevelingDataset, species: LevelingSpecies, setup: PokemonSetup): Attacker {
    return {
      level: setup.level,
      types: species.types,
      stats: this.stats.playerStats(species, setup),
      moves: this.moveSet.activeMoves(dataset, species, setup.level),
    };
  }

  /** O selvagem de uma espécie como ele nasce na hunt. */
  wild(species: LevelingSpecies): Defender {
    return {
      level: species.huntLevel,
      types: species.types,
      stats: this.stats.wildStats(species),
      hp: this.stats.wildHp(species),
    };
  }

  /**
   * Resultado de cada hunt liberada para o nível do treinador e da região escolhida.
   * Abates/h = 1 hora ÷ (tempo de luta no pior fator aleatório + 2 s até o próximo selvagem).
   */
  rank(dataset: LevelingDataset, attacker: Attacker, options: HuntRankingOptions): HuntResult[] {
    const fighter = options.skillId
      ? { ...attacker, moves: attacker.moves.filter((move) => move.id === options.skillId) }
      : attacker;
    if (!fighter.moves.length) {
      return [];
    }
    const speciesById = new Map(dataset.species.map((species) => [species.id, species]));
    return dataset.hunts
      .filter((hunt) => hunt.unlockLevel <= options.trainerLevel)
      .filter((hunt) => !options.region || hunt.region === options.region)
      .map((hunt) => {
        const wild = speciesById.get(hunt.speciesId)!;
        const defender = this.wild(wild);
        const { killsPerHour, worst } = this.killsPerHour(dataset, fighter, defender);
        const best = this.damage.simulateKill(dataset.typeChart, fighter, defender, 1);
        const vip = COMBAT_RULES.vipExpMultiplier;
        return {
          hunt,
          wild,
          wildHp: defender.hp,
          hitsMin: best.hits,
          hitsMax: worst.hits,
          mainMove: worst.mainMove,
          mainEffectiveness: worst.mainEffectiveness,
          skills: this.damage.skillHits(dataset.typeChart, attacker, defender),
          killsPerHour: Math.round(killsPerHour),
          expPerKill: hunt.expPerKill,
          expPerKillVip: Math.round(hunt.expPerKill * vip),
          expPerHour: Math.round(hunt.expPerKill * killsPerHour),
          expPerHourVip: Math.round(hunt.expPerKill * vip * killsPerHour),
        };
      });
  }

  /**
   * Abates por hora numa hunt, sem arredondar: 1 hora ÷ (luta no pior fator aleatório + 2 s).
   * Também devolve essa luta, porque o roteiro mostra os hits dela em cada etapa.
   *
   * @param attacker O Pokémon do jogador, já com os golpes que ele vai usar (habilidade filtrada).
   * @param defender O selvagem da hunt, como sai de `wild()`.
   */
  killsPerHour(dataset: LevelingDataset, attacker: Attacker, defender: Defender): KillRate {
    const worst = this.damage.simulateKill(
      dataset.typeChart,
      attacker,
      defender,
      COMBAT_RULES.damage.randomMin,
    );
    return { killsPerHour: HOUR_MS / (worst.timeMs + COMBAT_RULES.approachMs), worst };
  }

  /** Cópia ordenada pelo critério escolhido. */
  sort(results: readonly HuntResult[], sortId: HuntSortId): HuntResult[] {
    return [...results].sort(SORT_COMPARATORS[sortId]);
  }
}
