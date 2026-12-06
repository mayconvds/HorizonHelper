import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { DEFAULT_GROUP_ID } from './core/models/ranking-dataset.model';
import { RankingDataService } from './core/services/ranking-data.service';
import { SiteSection, siteSectionOf } from './core/utils/site-section';

/** Link de uma seção na barra do topo, com o Pokémon que a representa. */
interface SectionLink {
  section: SiteSection;
  label: string;
  path: string;
  /** Mewtwo é o 1º do ranking geral, Charizard o padrão do Onde upar e Rhyperior o melhor caçador dele. */
  spriteSlug: string;
}

const SECTION_LINKS: readonly SectionLink[] = [
  {
    section: 'ranking',
    label: 'Ranking por tipo',
    path: `/${DEFAULT_GROUP_ID}`,
    spriteSlug: 'mewtwo',
  },
  { section: 'leveling', label: 'Onde upar', path: '/onde-upar', spriteSlug: 'charizard' },
  { section: 'hunting', label: 'Onde caçar', path: '/onde-cacar', spriteSlug: 'rhyperior' },
];

/** Casca da aplicação: a barra do topo com as seções e as rotas. */
@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  private readonly router = inject(Router);
  private readonly rankingData = inject(RankingDataService);

  protected readonly rankingPath = `/${DEFAULT_GROUP_ID}`;
  protected readonly links = SECTION_LINKS;

  /** Seção da URL atual, para marcar o link com `aria-current`. */
  protected readonly section = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => siteSectionOf(event.urlAfterRedirects)),
    ),
    { initialValue: siteSectionOf(this.router.url) },
  );

  /**
   * A posição de cada sprite na folha vem do ranking.json; antes dele o sprite mostraria o
   * Pokémon errado, então o lugar fica reservado e vazio.
   */
  protected readonly spritesReady = computed(() => !!this.rankingData.dataset());
}
