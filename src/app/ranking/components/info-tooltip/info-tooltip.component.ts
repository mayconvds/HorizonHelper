import { Component, ElementRef, afterRenderEffect, computed, inject } from '@angular/core';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { TooltipService } from '../../services/tooltip.service';

/** Distância mínima entre o tooltip e a borda da janela. */
const VIEWPORT_PADDING = 8;
/** Espaço entre o ponteiro e o tooltip. */
const POINTER_GAP = 14;

/** Tooltip flutuante da página, para golpes e Pokémon. */
@Component({
  selector: 'app-info-tooltip',
  standalone: false,
  templateUrl: './info-tooltip.component.html',
  styleUrl: './info-tooltip.component.scss',
  host: {
    role: 'tooltip',
    '[hidden]': '!state()',
    '(window:scroll)': 'tooltip.hide()',
  },
})
export class InfoTooltipComponent {
  protected readonly tooltip = inject(TooltipService);
  private readonly data = inject(RankingDataService);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly state = this.tooltip.state;
  protected readonly dataset = this.data.dataset;

  /** Detalhes do Pokémon quando o tooltip é de Pokémon; null quando é de golpe. */
  protected readonly pokemon = computed(() => {
    const content = this.state()?.content;
    const dataset = this.dataset();
    if (content?.kind !== 'pokemon' || !dataset) {
      return null;
    }
    const species = dataset.species[content.slug];
    const chain = dataset.evolutionChains[content.chainOwner] ?? [];
    const stageIndex = chain.findIndex((step) => step.slug === content.slug);
    const step = stageIndex > 0 ? chain[stageIndex] : null;
    return {
      species,
      evolvesFrom: step ? dataset.species[chain[stageIndex - 1].slug].name : null,
      evolutionLevel: step?.level ?? null,
      stones: step?.stones ?? [],
      isFirstStage: stageIndex === 0,
    };
  });

  constructor() {
    // Mede depois de renderizar para manter o tooltip inteiro dentro da janela.
    afterRenderEffect({
      write: () => {
        const state = this.state();
        if (!state) {
          return;
        }
        const host = this.element.nativeElement;
        const box = host.getBoundingClientRect();
        let top = state.y - box.height - POINTER_GAP;
        if (top < VIEWPORT_PADDING) {
          top = state.y + POINTER_GAP + 4;
        }
        const maxLeft = window.innerWidth - box.width - VIEWPORT_PADDING;
        const left = Math.max(VIEWPORT_PADDING, Math.min(state.x - box.width / 2, maxLeft));
        host.style.left = `${left}px`;
        host.style.top = `${top}px`;
      },
    });
  }

  protected typeIcon(type: string): string {
    return `icons/types/${this.dataset()?.typeIcons[type]}.png`;
  }
}
