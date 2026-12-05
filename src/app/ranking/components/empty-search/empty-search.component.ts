import { Component, input } from '@angular/core';
import { RankingGroupData } from '../../../core/models/ranking-dataset.model';
import { joinWithAnd } from '../../../shared/utils/text-format';

/** Quantas formas intermediárias citar quando a busca só acha formas intermediárias. */
const MAX_LISTED_INTERMEDIATES = 5;

/** Mensagem de busca sem resultado, com atalhos para as abas onde o nome aparece. */
@Component({
  selector: 'app-empty-search',
  standalone: false,
  templateUrl: './empty-search.component.html',
})
export class EmptySearchComponent {
  /** Ex.: `em evolução final` ou `de tipo Gelo`. */
  readonly scope = input.required<string>();
  readonly otherGroups = input.required<RankingGroupData[]>();
  /** Formas intermediárias cujo nome bate com a busca. */
  readonly intermediates = input.required<string[]>();

  protected intermediatesText(): string {
    const names = this.intermediates();
    const verb =
      names.length === 1
        ? 'é forma intermediária e não entra'
        : 'são formas intermediárias e não entram';
    return `${joinWithAnd(names.slice(0, MAX_LISTED_INTERMEDIATES))} ${verb} no ranking.`;
  }
}
