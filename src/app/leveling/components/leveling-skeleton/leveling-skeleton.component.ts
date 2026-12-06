import { Component } from '@angular/core';

/** Larguras (px) das pílulas de região de mentira, do "Todas" ao "Unova Nv. 900". */
const REGION_WIDTHS_PX = [72, 72, 110, 110, 118, 112];
const MAIN_FIELD_COUNT = 4;
const IV_FIELD_COUNT = 6;
const SUMMARY_FIGURE_COUNT = 3;
const SUMMARY_TABLE_ROWS = 7;
const BEST_FIGURE_COUNT = 5;
const HUNT_ROW_COUNT = 5;
const HUNT_ROW_NUMBER_COUNT = 4;

/**
 * Formato do Onde upar enquanto o leveling.json chega: formulário, roteiro, Seu Pokémon e ranking
 * de hunts (ver DESIGN.md › Carregamento). Os títulos de seção são texto de verdade: não dependem
 * dos dados.
 */
@Component({
  selector: 'app-leveling-skeleton',
  standalone: false,
  templateUrl: './leveling-skeleton.component.html',
  styleUrl: './leveling-skeleton.component.scss',
})
export class LevelingSkeletonComponent {
  protected readonly regionWidths = REGION_WIDTHS_PX;
  protected readonly mainFields = Array.from({ length: MAIN_FIELD_COUNT });
  protected readonly ivFields = Array.from({ length: IV_FIELD_COUNT });
  protected readonly summaryFigures = Array.from({ length: SUMMARY_FIGURE_COUNT });
  protected readonly summaryRows = Array.from({ length: SUMMARY_TABLE_ROWS });
  protected readonly bestFigures = Array.from({ length: BEST_FIGURE_COUNT });
  protected readonly huntRows = Array.from({ length: HUNT_ROW_COUNT });
  protected readonly huntRowNumbers = Array.from({ length: HUNT_ROW_NUMBER_COUNT });
}
