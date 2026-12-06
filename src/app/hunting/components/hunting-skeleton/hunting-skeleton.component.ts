import { Component } from '@angular/core';

const SHEET_FACT_COUNT = 4;
const HUNTER_ROW_COUNT = 8;

/**
 * Formato do Onde caçar enquanto o leveling.json chega: ficha do alvo, destaque do 1º e a tabela
 * (ver DESIGN.md › Carregamento).
 */
@Component({
  selector: 'app-hunting-skeleton',
  standalone: false,
  templateUrl: './hunting-skeleton.component.html',
  styleUrl: './hunting-skeleton.component.scss',
})
export class HuntingSkeletonComponent {
  protected readonly sheetFacts = Array.from({ length: SHEET_FACT_COUNT });
  protected readonly hunterRows = Array.from({ length: HUNTER_ROW_COUNT });
}
