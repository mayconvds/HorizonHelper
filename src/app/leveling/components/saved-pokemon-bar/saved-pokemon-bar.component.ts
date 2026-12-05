import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { SavedPokemon } from '../../models/pokemon-setup.model';
import { toSlug } from '../../../shared/utils/text-format';

/** Combobox dos Pokémon salvos (com foto) e os botões Salvar, Salvar como novo e Remover. */
@Component({
  selector: 'app-saved-pokemon-bar',
  standalone: false,
  templateUrl: './saved-pokemon-bar.component.html',
  styleUrl: './saved-pokemon-bar.component.scss',
})
export class SavedPokemonBarComponent {
  readonly saved = input.required<readonly SavedPokemon[]>();
  /** Id da configuração aberta; null quando o formulário ainda não foi salvo. */
  readonly currentId = input.required<string | null>();
  /** O formulário difere da configuração salva aberta (ou não há nenhuma aberta). */
  readonly dirty = input.required<boolean>();
  /** Há um Pokémon válido no formulário para salvar. */
  readonly canSave = input.required<boolean>();

  readonly openSaved = output<SavedPokemon>();
  readonly save = output<void>();
  readonly saveAsNew = output<void>();
  readonly remove = output<void>();

  private readonly injector = inject(Injector);
  private readonly list = viewChild<ElementRef<HTMLUListElement>>('list');

  protected readonly expanded = signal(false);
  protected readonly active = signal(0);
  protected readonly slugOf = toSlug;

  protected readonly selected = computed(() =>
    this.saved().find((item) => item.id === this.currentId()),
  );

  protected readonly stateText = computed(() => {
    if (!this.canSave()) {
      return '';
    }
    return this.dirty() ? 'Alterações não salvas' : 'Salvo';
  });

  toggle(): void {
    if (this.expanded()) {
      this.close();
      return;
    }
    const index = this.saved().findIndex((item) => item.id === this.currentId());
    this.active.set(Math.max(0, index));
    this.expanded.set(true);
    // O foco vai para a lista depois que ela aparece no DOM.
    afterNextRender(() => this.list()?.nativeElement.focus(), { injector: this.injector });
  }

  close(): void {
    this.expanded.set(false);
  }

  choose(item: SavedPokemon): void {
    this.close();
    this.openSaved.emit(item);
  }

  onListKeydown(event: KeyboardEvent): void {
    const count = this.saved().length;
    const actions: Record<string, () => void> = {
      ArrowDown: () => this.active.update((index) => (index + 1) % count),
      ArrowUp: () => this.active.update((index) => (index - 1 + count) % count),
      Home: () => this.active.set(0),
      End: () => this.active.set(count - 1),
      Enter: () => this.choose(this.saved()[this.active()]),
      ' ': () => this.choose(this.saved()[this.active()]),
      Escape: () => this.close(),
    };
    const action = actions[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  }

  /** Fecha a lista quando o foco sai do combobox. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !(event.currentTarget as HTMLElement).contains(next)) {
      this.close();
    }
  }
}
