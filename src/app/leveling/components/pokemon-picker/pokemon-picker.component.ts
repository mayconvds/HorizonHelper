import { Component, computed, input, linkedSignal, output, signal } from '@angular/core';
import { LevelingSpecies } from '../../models/leveling-dataset.model';
import { dexNumber, normalizeSearch } from '../../../shared/utils/text-format';

/** Quantas sugestões aparecem enquanto o usuário digita. */
export const MAX_SUGGESTIONS = 8;

/** Campo do Pokémon com foto, autocompletar e o botão que abre a lista completa. */
@Component({
  selector: 'app-pokemon-picker',
  standalone: false,
  templateUrl: './pokemon-picker.component.html',
  styleUrl: './pokemon-picker.component.scss',
})
export class PokemonPickerComponent {
  readonly species = input.required<readonly LevelingSpecies[]>();
  /** Rótulo do campo: "Seu Pokémon" no Onde upar, "Buscar Pokémon" no Onde caçar. */
  readonly label = input('Seu Pokémon');
  /** Dica do campo vazio, para quando ainda não há Pokémon escolhido. */
  readonly placeholder = input('');
  /** Nome do Pokémon escolhido no momento; vazio se nenhum. */
  readonly value = input.required<string>();
  readonly picked = output<string>();
  readonly browseAll = output<void>();

  /** Texto do campo; volta para o nome escolhido sempre que ele muda por fora. */
  protected readonly text = linkedSignal(() => this.value());
  protected readonly dexNumber = dexNumber;
  protected readonly open = signal(false);
  protected readonly active = signal(0);

  protected readonly current = computed(() =>
    this.species().find((entry) => entry.name === this.value()),
  );

  /** Primeiro os que começam com o texto, depois os que só o contêm. */
  protected readonly suggestions = computed(() => {
    const query = normalizeSearch(this.text());
    if (!query || this.exactMatch()) {
      return [];
    }
    const name = (entry: LevelingSpecies) => normalizeSearch(entry.name);
    const starts = this.species().filter((entry) => name(entry).startsWith(query));
    const contains = this.species().filter(
      (entry) => !name(entry).startsWith(query) && name(entry).includes(query),
    );
    return [...starts, ...contains].slice(0, MAX_SUGGESTIONS);
  });

  protected readonly listOpen = computed(() => this.open() && this.suggestions().length > 0);

  private readonly exactMatch = computed(() => {
    const query = normalizeSearch(this.text());
    return this.species().find((entry) => normalizeSearch(entry.name) === query);
  });

  onInput(event: Event): void {
    this.text.set((event.target as HTMLInputElement).value);
    this.open.set(true);
    this.active.set(0);
    const match = this.exactMatch();
    if (match && match.name !== this.value()) {
      this.picked.emit(match.name);
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (!this.listOpen()) {
      return;
    }
    const count = this.suggestions().length;
    const actions: Record<string, () => void> = {
      ArrowDown: () => this.active.update((index) => (index + 1) % count),
      ArrowUp: () => this.active.update((index) => (index - 1 + count) % count),
      Enter: () => this.choose(this.suggestions()[this.active()]),
      Escape: () => this.open.set(false),
    };
    const action = actions[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  }

  choose(species: LevelingSpecies): void {
    this.text.set(species.name);
    this.open.set(false);
    this.picked.emit(species.name);
  }
}
