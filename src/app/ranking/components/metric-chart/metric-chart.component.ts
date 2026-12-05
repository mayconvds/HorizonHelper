import { Component, computed, inject, input, output } from '@angular/core';
import { typeColor } from '../../../core/models/pokemon-type.model';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { formatDecimal } from '../../../shared/utils/text-format';
import { METRIC_OPTIONS, MetricId, metricOption } from '../../models/metric.model';
import { RankedPokemon } from '../../models/ranked-pokemon.model';
import { RankingCalculatorService } from '../../services/ranking-calculator.service';

/** Gráfico de barras da aba, com a escolha de medida. */
@Component({
  selector: 'app-metric-chart',
  standalone: false,
  templateUrl: './metric-chart.component.html',
  styleUrl: './metric-chart.component.scss',
})
export class MetricChartComponent {
  private readonly calculator = inject(RankingCalculatorService);
  private readonly data = inject(RankingDataService);

  readonly title = input.required<string>();
  /** Pokémon visíveis, já na ordem da lista. */
  readonly pokemon = input.required<RankedPokemon[]>();
  readonly positions = input.required<Map<string, number>>();
  readonly championKey = input.required<string>();
  readonly metric = input.required<MetricId>();
  /** Maior valor da medida na aba; vira 100% do trilho. */
  readonly maxValue = input.required<number>();
  readonly legendTypes = input.required<string[]>();

  readonly metricChange = output<MetricId>();

  protected readonly metricOptions = METRIC_OPTIONS;
  protected readonly note = computed(() => metricOption(this.metric()).note);

  protected readonly rows = computed(() => {
    const metric = this.metric();
    return this.pokemon().map((pokemon) => ({
      pokemon,
      position: this.positions().get(pokemon.key),
      segments: this.calculator.barSegments(pokemon, metric),
      fillPercent: (pokemon.metrics[metric] / this.maxValue()) * 100,
      value: formatDecimal(pokemon.metrics[metric]),
      isChampion: pokemon.key === this.championKey(),
    }));
  });

  protected typeColor = typeColor;

  protected featuredIcon(pokemon: RankedPokemon): string | null {
    const type = pokemon.entry.featuredType;
    return type ? `icons/types/${this.data.dataset()?.typeIcons[type]}.png` : null;
  }
}
