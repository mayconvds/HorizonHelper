import { Component, input } from '@angular/core';
import { InclusionNotes } from '../../services/ranking-copy.service';

/** Rodapé "Como foi calculado" e "Quem entrou". */
@Component({
  selector: 'app-method-section',
  standalone: false,
  templateUrl: './method-section.component.html',
  styleUrl: './method-section.component.scss',
})
export class MethodSectionComponent {
  readonly notes = input.required<InclusionNotes>();
}
