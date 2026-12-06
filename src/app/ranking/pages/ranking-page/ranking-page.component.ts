import { DOCUMENT } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { ALL_GROUP_ID, DEFAULT_GROUP_ID } from '../../../core/models/ranking-dataset.model';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { normalizeSearch } from '../../../shared/utils/text-format';
import { DEFAULT_METRIC, DEFAULT_ORDER, MetricId, SortOrder } from '../../models/metric.model';
import { RankingCalculatorService } from '../../services/ranking-calculator.service';
import { RankingCopyService } from '../../services/ranking-copy.service';

/** Página do ranking de uma aba: liga a URL, os controles, o gráfico e os cartões. */
@Component({
  selector: 'app-ranking-page',
  standalone: false,
  templateUrl: './ranking-page.component.html',
})
export class RankingPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly data = inject(RankingDataService);
  private readonly calculator = inject(RankingCalculatorService);
  private readonly copy = inject(RankingCopyService);

  private readonly groupId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('groupId') ?? DEFAULT_GROUP_ID)),
    { initialValue: DEFAULT_GROUP_ID },
  );

  /** O ranking.json não carregou: a página mostra o erro em vez do skeleton. */
  readonly failed = this.data.failed;
  readonly metric = signal<MetricId>(DEFAULT_METRIC);
  readonly order = signal<SortOrder>(DEFAULT_ORDER);
  readonly query = signal('');

  readonly groups = computed(() => {
    const dataset = this.data.dataset();
    return dataset ? this.calculator.buildGroups(dataset) : [];
  });
  readonly group = computed(() => this.groups().find((group) => group.data.id === this.groupId()));

  /** Ranking da aba na medida escolhida e as posições fixas que os cartões citam. */
  readonly ranking = computed(() => {
    const group = this.group();
    if (!group) {
      return null;
    }
    const metric = this.metric();
    const ascending = this.calculator.sortAscending(group.members, metric);
    return {
      ascending,
      positions: this.calculator.positions(ascending),
      combatPositions: this.calculator.positions(
        this.calculator.sortAscending(group.members, 'combat'),
      ),
      sameTypePositions: this.calculator.positions(
        this.calculator.sortAscending(group.members, 'sameType'),
      ),
      championKey: ascending.at(-1)!.key,
      maxValue: Math.max(1, ...group.members.map((pokemon) => pokemon.metrics[metric])),
    };
  });

  /** Pokémon visíveis, na ordem da lista e filtrados pela busca. */
  readonly visible = computed(() => {
    const ranking = this.ranking();
    if (!ranking) {
      return [];
    }
    const ordered = this.order() === 'desc' ? [...ranking.ascending].reverse() : ranking.ascending;
    const query = normalizeSearch(this.query());
    return ordered.filter((pokemon) => this.calculator.matchesQuery(pokemon, query));
  });

  /** Textos da página, que não dependem da medida nem da busca. */
  readonly texts = computed(() => {
    const group = this.group();
    if (!group) {
      return null;
    }
    const order = this.order();
    return {
      title: this.copy.title(group),
      lede: this.copy.lede(group, order),
      figures: this.copy.figures(group),
      chartTitle: this.copy.chartTitle(order),
      notes: this.copy.inclusionNotes(group),
      legendTypes: [
        ...new Set(group.members.flatMap((pokemon) => pokemon.usedMoves.map((move) => move.type))),
      ].sort((a, b) => a.localeCompare(b, 'pt')),
      isAllGroup: group.data.id === ALL_GROUP_ID,
    };
  });

  readonly cardsHeading = computed(() => {
    const group = this.group();
    return group ? this.copy.cardsHeading(group.members.length, this.order(), this.metric()) : '';
  });

  readonly resultCount = computed(() => {
    const group = this.group();
    return this.query() && group
      ? `${this.visible().length} de ${group.members.length} nesta aba`
      : '';
  });

  /** Para a mensagem de busca vazia: abas onde o nome aparece e formas intermediárias com o nome. */
  readonly emptySearch = computed(() => {
    const group = this.group();
    const query = normalizeSearch(this.query());
    if (!group || !query) {
      return null;
    }
    const otherGroups = this.groups()
      .filter((candidate) => candidate !== group)
      .filter((candidate) =>
        candidate.members.some((pokemon) => this.calculator.matchesQuery(pokemon, query)),
      )
      .map((candidate) => candidate.data);
    const allGroup = this.groups().find((candidate) => candidate.data.id === ALL_GROUP_ID);
    const intermediates = otherGroups.length
      ? []
      : (allGroup?.data.intermediates ?? []).filter((name) =>
          normalizeSearch(name).includes(query),
        );
    const scope =
      group.data.id === ALL_GROUP_ID ? 'em evolução final' : `de tipo ${group.data.title}`;
    return { scope, otherGroups, intermediates };
  });

  constructor() {
    effect(() => {
      const group = this.group();
      if (group) {
        this.document.body.dataset['group'] = group.data.id;
      } else if (this.groups().length) {
        // Id de aba desconhecido na URL: volta para a aba padrão em vez de mostrar página vazia.
        this.router.navigate(['/', DEFAULT_GROUP_ID], { replaceUrl: true });
      }
    });
  }

  selectGroup(groupId: string): void {
    this.router.navigate(['/', groupId]);
  }
}
