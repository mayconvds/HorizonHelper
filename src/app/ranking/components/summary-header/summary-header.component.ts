import { Component, input } from '@angular/core';
import { SummaryFigure } from '../../services/ranking-copy.service';

/** Título, subtítulo e os quatro números de destaque da aba. */
@Component({
  selector: 'app-summary-header',
  standalone: false,
  templateUrl: './summary-header.component.html',
  styleUrl: './summary-header.component.scss',
})
export class SummaryHeaderComponent {
  readonly title = input.required<string>();
  readonly lede = input.required<string>();
  readonly figures = input.required<SummaryFigure[]>();
}
