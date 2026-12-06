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
import { LevelingDataset, LevelingHunt, LevelingSpecies } from '../models/leveling-dataset.model';
import { PokemonSetup } from '../models/pokemon-setup.model';
import { goldPerKill } from '../utils/loot-value';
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
  gold: (a, b) => b.goldPerHour - a.goldPerHour || b.expPerHour - a.expPerHour,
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
   * Abates/h e hits máximos vêm de lutas seguidas (`killsPerHour`); hits mínimos, de uma luta
   * com todos os golpes prontos e o maior fator aleatório.
   */
  rank(dataset: LevelingDataset, attacker: Attacker, options: HuntRankingOptions): HuntResult[] {
    const fighter = this.fighter(attacker, options.skillId);
    if (!fighter.moves.length) {
      return [];
    }
    const speciesById = new Map(dataset.species.map((species) => [species.id, species]));
    return dataset.hunts
      .filter((hunt) => hunt.unlockLevel <= options.trainerLevel)
      .filter((hunt) => !options.region || hunt.region === options.region)
      .map((hunt) =>
        this.resultOf(dataset, attacker, fighter, hunt, speciesById.get(hunt.speciesId)!),
      );
  }

  /**
   * A linha do ranking de uma hunt só, com o mesmo cálculo de `rank()`. O roteiro usa para mostrar
   * a etapa atual no nível atual do Pokémon e os golpes novos no meio de uma etapa.
   *
   * @param skillId Golpe usado sozinho; vazio = rotação do jogo.
   * @returns null quando o Pokémon não tem o golpe escolhido nesse nível.
   */
  huntResult(
    dataset: LevelingDataset,
    attacker: Attacker,
    hunt: LevelingHunt,
    skillId = '',
  ): HuntResult | null {
    const fighter = this.fighter(attacker, skillId);
    if (!fighter.moves.length) {
      return null;
    }
    const wild = dataset.species.find((species) => species.id === hunt.speciesId)!;
    return this.resultOf(dataset, attacker, fighter, hunt, wild);
  }

  /**
   * Abates por hora numa hunt, sem arredondar, no pior fator aleatório e com lutas seguidas (a
   * recarga dos golpes passa de uma luta para a outra): 1 hora ÷ tempo médio por abate, com 2 s
   * até o próximo selvagem. Os hits máximos também contam o selvagem que já está ao alcance, caso
   * em que a luta pode começar com o melhor golpe ainda em recarga.
   *
   * @param attacker O Pokémon do jogador, já com os golpes que ele vai usar (habilidade filtrada).
   * @param defender O selvagem da hunt, como sai de `wild()`.
   */
  killsPerHour(dataset: LevelingDataset, attacker: Attacker, defender: Defender): KillRate {
    const { randomMin } = COMBAT_RULES.damage;
    const paced = this.damage.simulateHunt(
      dataset.typeChart,
      attacker,
      defender,
      randomMin,
      COMBAT_RULES.approachMs,
    );
    const inRange = this.damage.simulateHunt(dataset.typeChart, attacker, defender, randomMin, 0);
    return {
      killsPerHour: HOUR_MS / paced.killTimeMs,
      hitsMax: Math.max(paced.hitsMax, inRange.hitsMax),
      mainMove: paced.mainMove,
      mainEffectiveness: paced.mainEffectiveness,
    };
  }

  /** Cópia ordenada pelo critério escolhido. */
  sort(results: readonly HuntResult[], sortId: HuntSortId): HuntResult[] {
    return [...results].sort(SORT_COMPARATORS[sortId]);
  }

  /** O atacante só com o golpe escolhido; sem escolha, com todos. */
  private fighter(attacker: Attacker, skillId: string): Attacker {
    return skillId
      ? { ...attacker, moves: attacker.moves.filter((move) => move.id === skillId) }
      : attacker;
  }

  private resultOf(
    dataset: LevelingDataset,
    attacker: Attacker,
    fighter: Attacker,
    hunt: LevelingHunt,
    wild: LevelingSpecies,
  ): HuntResult {
    const defender = this.wild(wild);
    const { killsPerHour, hitsMax, mainMove, mainEffectiveness } = this.killsPerHour(
      dataset,
      fighter,
      defender,
    );
    const best = this.damage.simulateKill(dataset.typeChart, fighter, defender, 1);
    const vip = COMBAT_RULES.vipExpMultiplier;
    const gold = goldPerKill(wild.drops, dataset.items);
    return {
      hunt,
      wild,
      wildHp: defender.hp,
      hitsMin: best.hits,
      hitsMax,
      mainMove,
      mainEffectiveness,
      skills: this.damage.skillHits(dataset.typeChart, attacker, defender),
      killsPerHour: Math.round(killsPerHour),
      expPerKill: hunt.expPerKill,
      expPerKillVip: Math.round(hunt.expPerKill * vip),
      expPerHour: Math.round(hunt.expPerKill * killsPerHour),
      expPerHourVip: Math.round(hunt.expPerKill * vip * killsPerHour),
      goldPerKill: Math.round(gold),
      goldPerHour: Math.round(gold * killsPerHour),
    };
  }
}
