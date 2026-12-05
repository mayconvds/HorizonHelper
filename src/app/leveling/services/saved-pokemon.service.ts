import { Injectable, InjectionToken, inject, signal } from '@angular/core';
import { DEFAULT_TRAINER_LEVEL, PokemonSetup, SavedPokemon } from '../models/pokemon-setup.model';

export const SAVED_POKEMON_KEY = 'horizonhelper.onde-upar.recentes';
export const TRAINER_LEVEL_KEY = 'horizonhelper.onde-upar.treinador';
/** Quantas configurações ficam guardadas; as mais antigas saem primeiro. */
export const MAX_SAVED_POKEMON = 20;

/** Armazenamento usado pelo serviço; os testes trocam por um falso. */
export const SAVED_POKEMON_STORAGE = new InjectionToken<Storage | null>('SAVED_POKEMON_STORAGE', {
  providedIn: 'root',
  factory: () => {
    try {
      return globalThis.localStorage ?? null;
    } catch {
      return null;
    }
  },
});

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

/**
 * Pokémon salvos e nível do treinador no localStorage deste navegador.
 * Sem armazenamento disponível (modo privado, cota cheia), tudo funciona e só não é lembrado.
 */
@Injectable({ providedIn: 'root' })
export class SavedPokemonService {
  private readonly storage = inject(SAVED_POKEMON_STORAGE);

  private readonly savedList = signal<SavedPokemon[]>(this.readList());

  /** Configurações salvas, da mais recente para a mais antiga. */
  readonly saved = this.savedList.asReadonly();

  /** Grava por cima de uma configuração existente e a leva para o topo; devolve o id. */
  save(id: string, setup: PokemonSetup): string {
    this.writeList([{ id, ...setup }, ...this.savedList().filter((item) => item.id !== id)]);
    return id;
  }

  /** Grava como uma configuração nova, mesmo que o Pokémon já tenha outras; devolve o id. */
  saveAsNew(setup: PokemonSetup): string {
    return this.save(newId(), setup);
  }

  remove(id: string): void {
    this.writeList(this.savedList().filter((item) => item.id !== id));
  }

  /** Configuração salva mais recente de uma espécie, se houver. */
  latestFor(name: string): SavedPokemon | undefined {
    return this.savedList().find((item) => item.name === name);
  }

  trainerLevel(): number {
    const stored = Number(this.read(TRAINER_LEVEL_KEY));
    return stored > 0 ? stored : DEFAULT_TRAINER_LEVEL;
  }

  saveTrainerLevel(level: number): void {
    this.write(TRAINER_LEVEL_KEY, String(level));
  }

  private readList(): SavedPokemon[] {
    try {
      const list: unknown = JSON.parse(this.read(SAVED_POKEMON_KEY) ?? '[]');
      if (!Array.isArray(list)) {
        return [];
      }
      // Itens salvos antes de existir o id ganham um agora, para poderem ser editados e removidos.
      return list.map((item: SavedPokemon) => ({ ...item, id: item.id ?? newId() }));
    } catch {
      return [];
    }
  }

  private writeList(list: SavedPokemon[]): void {
    const trimmed = list.slice(0, MAX_SAVED_POKEMON);
    this.savedList.set(trimmed);
    this.write(SAVED_POKEMON_KEY, JSON.stringify(trimmed));
  }

  private read(key: string): string | null {
    try {
      return this.storage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  private write(key: string, value: string): void {
    try {
      this.storage?.setItem(key, value);
    } catch {
      // Sem espaço ou sem permissão: segue sem lembrar.
    }
  }
}
