import {
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  afterRenderEffect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { typeColor } from '../../../core/models/pokemon-type.model';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { SORT_OPTIONS, SortOrder } from '../../models/metric.model';
import { RankingGroupView } from '../../models/ranked-pokemon.model';

/** Espera depois da última tecla antes de filtrar, para não redesenhar a cada letra. */
export const SEARCH_DEBOUNCE_MS = 120;

/** Abas de tipo, ordem da lista e busca por nome. */
@Component({
  selector: 'app-ranking-controls',
  standalone: false,
  templateUrl: './ranking-controls.component.html',
  styleUrl: './ranking-controls.component.scss',
})
export class RankingControlsComponent implements OnInit {
  private readonly data = inject(RankingDataService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly typing = new Subject<string>();
  private readonly tabs = viewChild.required<ElementRef<HTMLElement>>('tabs');

  readonly groups = input.required<RankingGroupView[]>();
  readonly currentGroupId = input.required<string>();
  readonly order = input.required<SortOrder>();
  /** Ex.: `3 de 18 nesta aba`; vazio sem busca. */
  readonly resultCount = input('');

  readonly groupSelect = output<string>();
  readonly orderChange = output<SortOrder>();
  readonly queryChange = output<string>();

  protected readonly sortOptions = SORT_OPTIONS;

  constructor() {
    // No celular a faixa de abas rola de lado: centraliza a aba atual sem mexer na rolagem da página.
    afterRenderEffect(() => {
      this.currentGroupId();
      const strip = this.tabs().nativeElement;
      const tab = strip.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!tab || strip.scrollWidth <= strip.clientWidth) {
        return;
      }
      strip.scrollLeft = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
    });
  }

  ngOnInit(): void {
    this.typing
      .pipe(
        debounceTime(SEARCH_DEBOUNCE_MS),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((query) => this.queryChange.emit(query));
  }

  protected onType(event: Event): void {
    this.typing.next((event.target as HTMLInputElement).value);
  }

  protected iconFile(group: RankingGroupView): string | undefined {
    return this.data.dataset()?.typeIcons[group.data.title];
  }

  protected dotColor(group: RankingGroupView): string {
    return typeColor(group.data.id);
  }
}
