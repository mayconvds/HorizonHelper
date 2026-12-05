import { Injectable } from '@angular/core';
import {
  ALL_GROUP_ID,
  BEST_GROUP_ID,
  MoveData,
  PokemonEntryData,
  RankingDataset,
  RankingGroupData,
} from '../../core/models/ranking-dataset.model';
import { TYPE_IDS } from '../../core/models/pokemon-type.model';
import { normalizeSearch } from '../../shared/utils/text-format';
import { MetricId } from '../models/metric.model';
import { BarSegment, RankedPokemon, RankingGroupView } from '../models/ranked-pokemon.model';

/** Quantos golpes de dano o jogo usa em combate (guia de combate da Pokepedia). */
export const MAX_COMBAT_MOVES = 16;

const byPowerDescending = (a: MoveData, b: MoveData) => b.power - a.power;
const sumPowers = (moves: readonly MoveData[]) => moves.reduce((sum, move) => sum + move.power, 0);

/**
 * Desempate da Pokepedia: compara o golpe mais forte, depois o segundo, e assim por diante.
 * Os dois arrays já vêm do mais forte ao mais fraco.
 */
function comparePowers(a: readonly MoveData[], b: readonly MoveData[]): number {
  for (let index = 0; index < MAX_COMBAT_MOVES; index++) {
    const difference = (a[index]?.power ?? 0) - (b[index]?.power ?? 0);
    if (difference) {
      return difference;
    }
  }
  return 0;
}

/** Calcula medidas, rankings e barras a partir do dataset. Sem estado: só funções puras. */
@Injectable({ providedIn: 'root' })
export class RankingCalculatorService {
  /** Monta todas as abas, na ordem do dataset, com os Pokémon já calculados. */
  buildGroups(dataset: RankingDataset): RankingGroupView[] {
    return dataset.groups.map((group) => {
      const members = dataset.pokemon
        .filter((entry) => entry.groupId === group.id)
        .map((entry) => this.rankEntry(entry, group));
      const defaultMetric: MetricId = group.id === BEST_GROUP_ID ? 'combat' : 'total';
      return { data: group, members, defaultRanking: this.sortAscending(members, defaultMetric) };
    });
  }

  /** Do pior ao melhor pela medida; empates caem para a soma e depois para o desempate golpe a golpe. */
  sortAscending(members: readonly RankedPokemon[], metric: MetricId): RankedPokemon[] {
    return [...members].sort(
      (a, b) =>
        a.metrics[metric] - b.metrics[metric] ||
        (metric === 'sameType' ? comparePowers(a.sameTypeMoves, b.sameTypeMoves) : 0) ||
        a.metrics.total - b.metrics.total ||
        comparePowers(a.usedMoves, b.usedMoves),
    );
  }

  /** Posição (1º = melhor) de cada Pokémon, pela chave, a partir de uma lista do pior ao melhor. */
  positions(sortedAscending: readonly RankedPokemon[]): Map<string, number> {
    return new Map(
      sortedAscending.map((pokemon, index) => [pokemon.key, sortedAscending.length - index]),
    );
  }

  /** Blocos da barra de um Pokémon na medida escolhida. */
  barSegments(pokemon: RankedPokemon, metric: MetricId): BarSegment[] {
    switch (metric) {
      case 'total':
        return this.powerSegments(pokemon.usedMoves, pokemon.metrics.total);
      case 'sameType':
        return this.powerSegments(pokemon.sameTypeMoves, pokemon.metrics.sameType);
      case 'combat':
        return this.combatSegments(pokemon);
      case 'strongest':
        return [
          { widthPercent: 100, type: pokemon.strongestMove.type, move: pokemon.strongestMove },
        ];
      case 'average':
        return [{ widthPercent: 100, type: null, move: null }];
    }
  }

  /** Verdadeiro quando o nome contém a busca já normalizada (busca vazia aceita todos). */
  matchesQuery(pokemon: RankedPokemon, normalizedQuery: string): boolean {
    return !normalizedQuery || normalizeSearch(pokemon.entry.name).includes(normalizedQuery);
  }

  private rankEntry(entry: PokemonEntryData, group: RankingGroupData): RankedPokemon {
    const sorted = [...entry.moves].sort(byPowerDescending);
    const usedMoves = sorted.slice(0, MAX_COMBAT_MOVES);
    const sameTypes = entry.featuredType
      ? [entry.featuredType]
      : group.id === ALL_GROUP_ID
        ? entry.types
        : [group.title];
    const sameTypeMoves = sorted
      .filter((move) => sameTypes.includes(move.type))
      .slice(0, MAX_COMBAT_MOVES);
    const total = sumPowers(usedMoves);
    return {
      entry,
      key: entry.featuredType ? `${entry.slug}-${TYPE_IDS[entry.featuredType]}` : entry.slug,
      usedMoves,
      cutMoves: sorted.slice(MAX_COMBAT_MOVES),
      sameTypeLabel: entry.featuredType ?? group.title,
      sameTypeMoves,
      strongestMove: sorted[0],
      fullLevel: Math.max(...usedMoves.map((move) => move.level)),
      metrics: {
        total,
        average: total / usedMoves.length,
        strongest: sorted[0].power,
        sameType: sumPowers(sameTypeMoves),
        combat: entry.combatScore,
      },
    };
  }

  private powerSegments(moves: readonly MoveData[], total: number): BarSegment[] {
    return moves.map((move) => ({
      widthPercent: (move.power / total) * 100,
      type: move.type,
      move,
    }));
  }

  private combatSegments(pokemon: RankedPokemon): BarSegment[] {
    return pokemon.entry.moveUsage.flatMap((usage) => {
      const move = pokemon.entry.moves.find((candidate) => candidate.name === usage.name);
      if (!move) {
        return [];
      }
      return [
        {
          widthPercent: (usage.damagePerSecond / pokemon.metrics.combat) * 100,
          type: move.type,
          move,
        },
      ];
    });
  }
}
