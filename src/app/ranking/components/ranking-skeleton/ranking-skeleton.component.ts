import { Component } from '@angular/core';

/** Larguras (px) das abas de mentira: variadas como os nomes dos tipos, para não parecer uma régua. */
const TAB_WIDTHS_PX = [
  104, 170, 92, 96, 98, 100, 108, 118, 104, 126, 124, 108, 100, 100, 112, 104, 108, 92, 116, 90,
];
/** Larguras (%) das barras do gráfico de mentira, caindo como num ranking de verdade. */
const BAR_WIDTHS_PERCENT = [100, 96, 92, 88, 85, 82, 78, 74, 70, 66];
const FIGURE_COUNT = 4;
const METRIC_COUNT = 5;
const CARD_COUNT = 2;
const CARD_STAT_COUNT = 4;

/** Formato da página do ranking enquanto o ranking.json chega (ver DESIGN.md › Carregamento). */
@Component({
  selector: 'app-ranking-skeleton',
  standalone: false,
  templateUrl: './ranking-skeleton.component.html',
  styleUrl: './ranking-skeleton.component.scss',
})
export class RankingSkeletonComponent {
  protected readonly tabWidths = TAB_WIDTHS_PX;
  protected readonly barWidths = BAR_WIDTHS_PERCENT;
  protected readonly figures = Array.from({ length: FIGURE_COUNT });
  protected readonly metrics = Array.from({ length: METRIC_COUNT });
  protected readonly cards = Array.from({ length: CARD_COUNT });
  protected readonly cardStats = Array.from({ length: CARD_STAT_COUNT });
}
