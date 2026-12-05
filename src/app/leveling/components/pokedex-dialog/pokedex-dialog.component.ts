import { Component, ElementRef, computed, input, output, signal, viewChild } from '@angular/core';
import { LIGHT_TEXT_TYPES, TYPE_IDS, typeColor } from '../../../core/models/pokemon-type.model';
import { dexNumber, normalizeSearch } from '../../../shared/utils/text-format';
import { LevelingSpecies } from '../../models/leveling-dataset.model';

/** Modal com todos os Pokémon: busca por nome, filtro por tipo e faixa de nível do selvagem. */
@Component({
  selector: 'app-pokedex-dialog',
  standalone: false,
  templateUrl: './pokedex-dialog.component.html',
  styleUrl: './pokedex-dialog.component.scss',
})
export class PokedexDialogComponent {
  readonly species = input.required<readonly LevelingSpecies[]>();
  readonly picked = output<string>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');

  protected readonly types = Object.keys(TYPE_IDS);
  protected readonly query = signal('');
  protected readonly type = signal('');
  protected readonly minLevel = signal<number | null>(null);
  protected readonly maxLevel = signal<number | null>(null);

  protected readonly filtered = computed(() => {
    const query = normalizeSearch(this.query());
    const type = this.type();
    const min = this.minLevel() ?? 0;
    const max = this.maxLevel() ?? Infinity;
    return this.species().filter(
      (entry) =>
        (!query || normalizeSearch(entry.name).includes(query)) &&
        (!type || entry.types.includes(type)) &&
        entry.huntLevel >= min &&
        entry.huntLevel <= max,
    );
  });

  protected readonly typeColor = typeColor;
  protected readonly dexNumber = dexNumber;
  protected readonly lightText = (type: string) => LIGHT_TEXT_TYPES.has(type);

  open(): void {
    this.dialog().nativeElement.showModal();
    this.search().nativeElement.focus();
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  /** Clique no fundo escurecido (fora do conteúdo) fecha o modal. */
  onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.close();
    }
  }

  pick(species: LevelingSpecies): void {
    this.close();
    this.picked.emit(species.name);
  }

  setLevel(bound: 'min' | 'max', event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    const value = raw === '' ? null : Number(raw);
    (bound === 'min' ? this.minLevel : this.maxLevel).set(value);
  }

  toggleType(type: string): void {
    this.type.update((current) => (current === type ? '' : type));
  }
}
