import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { DEFAULT_GROUP_ID } from './core/models/ranking-dataset.model';
import { siteSectionOf } from './core/utils/site-section';

/** Casca da aplicação: a barra do topo com as seções e as rotas. */
@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  private readonly router = inject(Router);

  protected readonly rankingPath = `/${DEFAULT_GROUP_ID}`;

  /** Seção da URL atual, para marcar o link com `aria-current`. */
  protected readonly section = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => siteSectionOf(event.urlAfterRedirects)),
    ),
    { initialValue: siteSectionOf(this.router.url) },
  );
}
