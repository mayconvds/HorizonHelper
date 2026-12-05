import { Injectable } from '@angular/core';
import { ALL_GROUP_ID, BEST_GROUP_ID } from '../../core/models/ranking-dataset.model';
import { formatDecimal, joinWithAnd } from '../../shared/utils/text-format';
import { MetricId, SortOrder, metricOption } from '../models/metric.model';
import { RankedPokemon, RankingGroupView } from '../models/ranked-pokemon.model';

/** Acima disso, o empate no golpe mais forte vira só uma contagem. */
const MAX_LISTED_STRONGEST_HOLDERS = 6;

/** Um dos quatro números de destaque do topo. */
export interface SummaryFigure {
  slug: string;
  value: string;
  caption: string;
}

/** Os dois parágrafos de "Quem entrou". */
export interface InclusionNotes {
  included: string;
  excluded: string;
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const isAllGroup = (group: RankingGroupView) => group.data.id === ALL_GROUP_ID;
const isBestGroup = (group: RankingGroupView) => group.data.id === BEST_GROUP_ID;

/** Monta os textos da página a partir dos dados calculados de uma aba. */
@Injectable({ providedIn: 'root' })
export class RankingCopyService {
  direction(order: SortOrder): string {
    return order === 'desc' ? 'do melhor ao pior' : 'do pior ao melhor';
  }

  title(group: RankingGroupView): string {
    if (isBestGroup(group)) {
      return 'O melhor de cada tipo pela nota de combate';
    }
    const best = group.defaultRanking.at(-1)!.entry.name;
    return isAllGroup(group)
      ? `${best} tem o arsenal mais forte de todos`
      : `${best} tem o arsenal ${group.data.adjective} mais forte`;
  }

  lede(group: RankingGroupView, order: SortOrder): string {
    const count = group.members.length;
    const direction = this.direction(order);
    if (isBestGroup(group)) {
      return `Para cada um dos 18 tipos, o Pokémon em evolução final com a maior nota de combate (dano médio por segundo na simulação). Os ${count} campeões aparecem ${direction}, pela nota.`;
    }
    if (isAllGroup(group)) {
      return `Todos os ${count} Pokémon em evolução final no Poke Horizon Idle, de todos os tipos, ${direction}, pela soma de poder dos golpes que cada um usa em combate.`;
    }
    return `Os ${count} Pokémon de tipo ${group.data.title} em evolução final no Poke Horizon Idle, ${direction}, pela soma de poder dos golpes que cada um usa em combate.`;
  }

  chartTitle(order: SortOrder): string {
    return `Poder dos golpes, ${this.direction(order)}`;
  }

  cardsHeading(count: number, order: SortOrder, metric: MetricId): string {
    const range = order === 'desc' ? `Do 1º ao ${count}º lugar` : `Do ${count}º ao 1º lugar`;
    return `${range} · ${capitalize(metricOption(metric).name)}`;
  }

  figures(group: RankingGroupView): SummaryFigure[] {
    const ranking = group.defaultRanking;
    const best = ranking.at(-1)!;
    const worst = ranking[0];
    const highestAverage = this.highest(group.members, 'average');
    if (isBestGroup(group)) {
      const highestTotal = this.highest(group.members, 'total');
      return [
        this.figure(
          best,
          formatDecimal(best.metrics.combat),
          `maior nota de combate, ${best.entry.name} (${best.entry.featuredType})`,
        ),
        this.figure(
          highestTotal,
          formatDecimal(highestTotal.metrics.total),
          `maior soma de poder entre os campeões, ${highestTotal.entry.name} (${highestTotal.entry.featuredType})`,
        ),
        this.figure(
          highestAverage,
          formatDecimal(highestAverage.metrics.average),
          `maior média por golpe, ${highestAverage.entry.name} (${highestAverage.entry.featuredType})`,
        ),
        this.figure(
          worst,
          formatDecimal(worst.metrics.combat),
          `menor nota entre os campeões, ${worst.entry.name} (${worst.entry.featuredType})`,
        ),
      ];
    }
    const highestStrongest = this.highest(group.members, 'strongest');
    return [
      this.figure(
        best,
        formatDecimal(best.metrics.total),
        `soma de poder, ${best.entry.name} em 1º`,
      ),
      this.figure(
        highestStrongest,
        String(highestStrongest.metrics.strongest),
        this.strongestCaption(group, highestStrongest),
      ),
      this.figure(
        highestAverage,
        formatDecimal(highestAverage.metrics.average),
        `maior média por golpe, ${highestAverage.entry.name}`,
      ),
      this.figure(
        worst,
        formatDecimal(worst.metrics.total),
        `menor soma, ${worst.entry.name} em ${ranking.length}º`,
      ),
    ];
  }

  inclusionNotes(group: RankingGroupView): InclusionNotes {
    const count = group.members.length;
    if (isBestGroup(group)) {
      const names = group.members.map((pokemon) => pokemon.entry.name);
      const repeated = [...new Set(names.filter((name, index) => names.indexOf(name) !== index))];
      return {
        included:
          'Nesta aba, cada tipo entra com um único Pokémon: o de maior nota de combate entre os que estão na evolução final daquele tipo. Empate na nota é decidido pela soma de poder dos golpes.',
        excluded: `Quem é o melhor de dois tipos aparece duas vezes: ${joinWithAnd(repeated)}.`,
      };
    }
    const solo = group.members
      .filter((pokemon) => !pokemon.entry.ancestors.length)
      .map((pokemon) => pokemon.entry.name);
    if (isAllGroup(group)) {
      return {
        included: `A Pokepedia tem ${group.data.speciesCount} Pokémon. Entraram os ${count} que não evoluem mais: ${count - solo.length} finais de linha e ${solo.length} que não evoluem. Quem tem dois tipos aparece uma vez só aqui, mas está nas abas dos dois tipos.`,
        excluded: `Ficaram de fora as ${group.data.intermediates.length} formas intermediárias.`,
      };
    }
    const soloText = solo.length === 1 ? 'que não evolui' : 'que não evoluem';
    return {
      included: `A Pokepedia tem ${group.data.speciesCount} Pokémon com tipo ${group.data.title}. Entraram os ${count} que não evoluem mais: ${count - solo.length} finais de linha e ${solo.length} ${soloText} (${joinWithAnd(solo)}).`,
      excluded: `Ficaram de fora as ${group.data.intermediates.length} formas intermediárias: ${joinWithAnd(group.data.intermediates)}.`,
    };
  }

  /** Primeiro da lista com o maior valor; em empate, vale a ordem do dataset, como no site original. */
  private highest(members: readonly RankedPokemon[], metric: MetricId): RankedPokemon {
    return [...members].sort((a, b) => b.metrics[metric] - a.metrics[metric])[0];
  }

  private strongestCaption(group: RankingGroupView, holder: RankedPokemon): string {
    const holders = group.members.filter(
      (pokemon) => pokemon.metrics.strongest === holder.metrics.strongest,
    );
    if (holders.length > MAX_LISTED_STRONGEST_HOLDERS) {
      return `maior golpe, de ${holders.length} Pokémon`;
    }
    if (holders.length === 1) {
      return `maior golpe: ${holder.strongestMove.name}, de ${holder.entry.name}`;
    }
    return `maior golpe, empatado entre ${joinWithAnd(holders.map((pokemon) => pokemon.entry.name))}`;
  }

  private figure(pokemon: RankedPokemon, value: string, caption: string): SummaryFigure {
    return { slug: pokemon.entry.slug, value, caption };
  }
}
