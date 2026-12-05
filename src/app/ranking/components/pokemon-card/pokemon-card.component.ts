import { Component, computed, inject, input } from '@angular/core';
import { MoveData } from '../../../core/models/ranking-dataset.model';
import { typeColor } from '../../../core/models/pokemon-type.model';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { formatDecimal, joinWithAnd } from '../../../shared/utils/text-format';
import { MetricId, metricOption } from '../../models/metric.model';
import { RankedPokemon } from '../../models/ranked-pokemon.model';
import { RankingCalculatorService } from '../../services/ranking-calculator.service';

/** Quantos golpes citar em "Mais dano vem de". */
const TOP_DAMAGE_MOVES = 2;

/** Cartão de detalhe de um Pokémon: posição, linha evolutiva, medidas e golpes. */
@Component({
  selector: 'app-pokemon-card',
  standalone: false,
  templateUrl: './pokemon-card.component.html',
  styleUrl: './pokemon-card.component.scss',
  host: {
    '[attr.id]': 'pokemon().key',
    '[class.pokemon-card--champion]': 'isChampion()',
  },
})
export class PokemonCardComponent {
  private readonly calculator = inject(RankingCalculatorService);
  private readonly data = inject(RankingDataService);

  readonly pokemon = input.required<RankedPokemon>();
  readonly metric = input.required<MetricId>();
  /** Posição na medida escolhida. */
  readonly position = input.required<number>();
  readonly isChampion = input.required<boolean>();
  readonly maxValue = input.required<number>();
  /** Posições fixas nas duas medidas que o cartão sempre descreve. */
  readonly combatPosition = input.required<number>();
  readonly sameTypePosition = input.required<number>();
  /** Na aba Geral, "Só golpes do tipo" conta os tipos do próprio Pokémon. */
  readonly isAllGroup = input.required<boolean>();

  protected readonly entry = computed(() => this.pokemon().entry);
  protected readonly evolution = computed(() => {
    const dataset = this.data.dataset();
    const steps = dataset?.evolutionChains[this.entry().slug] ?? [];
    return steps.map((step) => ({
      ...step,
      name: dataset?.species[step.slug]?.name ?? step.slug,
      isCurrent: step.slug === this.entry().slug,
    }));
  });
  protected readonly segments = computed(() =>
    this.calculator.barSegments(this.pokemon(), this.metric()),
  );
  protected readonly fillPercent = computed(
    () => (this.pokemon().metrics[this.metric()] / this.maxValue()) * 100,
  );
  protected readonly barLabel = computed(() => {
    const name = metricOption(this.metric()).name;
    return `${name.charAt(0).toUpperCase()}${name.slice(1)}: ${formatDecimal(this.pokemon().metrics[this.metric()])}`;
  });
  protected readonly topDamageMoves = computed(() =>
    joinWithAnd(
      this.entry()
        .moveUsage.slice(0, TOP_DAMAGE_MOVES)
        .map((usage) => usage.name),
    ),
  );
  protected readonly sameTypeScope = computed(() =>
    this.isAllGroup() ? 'dos tipos dele' : `de ${this.pokemon().sameTypeLabel}`,
  );
  protected readonly ownTypeMoveCount = computed(
    () => this.entry().moves.filter((move) => move.type === this.pokemon().sameTypeLabel).length,
  );
  /** Tabela de golpes na ordem em que são liberados. */
  protected readonly movesByLevel = computed(() =>
    [...this.entry().moves].sort((a, b) => a.level - b.level || b.power - a.power),
  );

  protected typeColor = typeColor;
  protected formatDecimal = formatDecimal;

  protected isCut(move: MoveData): boolean {
    return this.pokemon().cutMoves.includes(move);
  }

  protected stoneIcon(icon: string): string {
    return `icons/stones/${icon}.png`;
  }
}
