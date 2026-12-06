import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { HuntRankingService } from '../../../leveling/services/hunt-ranking.service';
import { LevelingDataService } from '../../../leveling/services/leveling-data.service';
import { effectivenessLabel } from '../../../leveling/utils/effectiveness-label';
import { HunterRankingService } from '../../services/hunter-ranking.service';

/** Quantos caçadores aparecem antes do botão "Mostrar todos". */
export const HUNTERS_PAGE_SIZE = 25;

/** Página "Onde caçar": o alvo vem de `?pokemon=<slug>`, o mesmo slug do Ranking por tipo. */
@Component({
  selector: 'app-hunting-page',
  standalone: false,
  templateUrl: './hunting-page.component.html',
  styleUrl: './hunting-page.component.scss',
})
export class HuntingPageComponent {
  private readonly data = inject(LevelingDataService);
  private readonly hunters = inject(HunterRankingService);
  private readonly fights = inject(HuntRankingService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly dataset = this.data.dataset;
  /** O leveling.json não carregou: a página mostra o erro em vez do skeleton. */
  protected readonly failed = this.data.failed;

  readonly slug = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('pokemon') ?? '')),
    { initialValue: '' },
  );
  /** Volta a mostrar só os primeiros sempre que o alvo muda. */
  readonly showAll = linkedSignal({ source: this.slug, computation: () => false });

  readonly target = computed(() =>
    this.dataset()?.species.find((species) => species.slug === this.slug()),
  );

  readonly hunts = computed(() => {
    const dataset = this.dataset();
    const target = this.target();
    return dataset && target ? this.hunters.huntsOf(dataset, target) : [];
  });

  readonly wildHp = computed(() => {
    const target = this.target();
    return target ? this.fights.wild(target).hp : 0;
  });

  readonly ranking = computed(() => {
    const dataset = this.dataset();
    const target = this.target();
    return dataset && target ? this.hunters.rank(dataset, target) : [];
  });

  readonly visible = computed(() =>
    this.showAll() ? this.ranking() : this.ranking().slice(0, HUNTERS_PAGE_SIZE),
  );
  readonly hiddenCount = computed(() => this.ranking().length - this.visible().length);

  readonly bestEffectiveness = computed(() => {
    const best = this.ranking()[0];
    return best ? effectivenessLabel(best.mainEffectiveness) : null;
  });

  constructor() {
    // Esta página não pertence a nenhuma aba de tipo: volta ao ambiente padrão.
    delete inject(DOCUMENT).body.dataset['group'];
  }

  /** Troca o alvo pela busca ou pelo modal: o alvo vive na URL, então o link continua compartilhável. */
  pickTarget(name: string): void {
    const species = this.dataset()?.species.find((entry) => entry.name === name);
    if (species) {
      this.router.navigate([], { relativeTo: this.route, queryParams: { pokemon: species.slug } });
    }
  }
}
