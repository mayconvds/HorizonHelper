import { TestBed } from '@angular/core/testing';
import { DEFAULT_SETUP, DEFAULT_TRAINER_LEVEL } from '../models/pokemon-setup.model';
import {
  MAX_SAVED_POKEMON,
  SAVED_POKEMON_KEY,
  SAVED_POKEMON_STORAGE,
  SavedPokemonService,
  TRAINER_LEVEL_KEY,
} from './saved-pokemon.service';

/** localStorage em memória para os testes. */
class MemoryStorage implements Storage {
  private readonly items = new Map<string, string>();
  get length() {
    return this.items.size;
  }
  clear() {
    this.items.clear();
  }
  getItem(key: string) {
    return this.items.get(key) ?? null;
  }
  key(index: number) {
    return [...this.items.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.items.delete(key);
  }
  setItem(key: string, value: string) {
    this.items.set(key, value);
  }
}

describe('SavedPokemonService', () => {
  let storage: MemoryStorage;

  const create = () => {
    TestBed.configureTestingModule({
      providers: [{ provide: SAVED_POKEMON_STORAGE, useValue: storage }],
    });
    return TestBed.inject(SavedPokemonService);
  };

  beforeEach(() => {
    storage = new MemoryStorage();
  });

  it('salvar como novo cria outra configuração do mesmo Pokémon', () => {
    const service = create();

    const first = service.saveAsNew(DEFAULT_SETUP);
    const second = service.saveAsNew({ ...DEFAULT_SETUP, level: 200 });

    expect(first).not.toBe(second);
    expect(service.saved().map((item) => item.level)).toEqual([200, 100]);
  });

  it('salvar grava por cima da configuração aberta e a leva para o topo', () => {
    const service = create();
    const first = service.saveAsNew(DEFAULT_SETUP);
    service.saveAsNew({ ...DEFAULT_SETUP, name: 'Pikachu' });

    service.save(first, { ...DEFAULT_SETUP, level: 150 });

    expect(service.saved()).toHaveLength(2);
    expect(service.saved()[0]).toMatchObject({ id: first, level: 150 });
  });

  it('remove pelo id e persiste no armazenamento', () => {
    const service = create();
    const id = service.saveAsNew(DEFAULT_SETUP);

    service.remove(id);

    expect(service.saved()).toEqual([]);
    expect(storage.getItem(SAVED_POKEMON_KEY)).toBe('[]');
  });

  it('guarda no máximo 20 configurações', () => {
    const service = create();
    for (let level = 1; level <= MAX_SAVED_POKEMON + 5; level++) {
      service.saveAsNew({ ...DEFAULT_SETUP, level });
    }

    expect(service.saved()).toHaveLength(MAX_SAVED_POKEMON);
    expect(service.saved()[0].level).toBe(MAX_SAVED_POKEMON + 5);
  });

  it('dá id a itens salvos antes de existir o id', () => {
    storage.setItem(SAVED_POKEMON_KEY, JSON.stringify([{ ...DEFAULT_SETUP }]));

    const [item] = create().saved();

    expect(item.id).toBeTruthy();
  });

  it('latestFor devolve a configuração mais recente da espécie', () => {
    const service = create();
    service.saveAsNew(DEFAULT_SETUP);
    service.saveAsNew({ ...DEFAULT_SETUP, level: 300 });

    expect(service.latestFor('Charizard')?.level).toBe(300);
    expect(service.latestFor('Pikachu')).toBeUndefined();
  });

  it('lembra o nível do treinador, com 100 como padrão', () => {
    const service = create();
    expect(service.trainerLevel()).toBe(DEFAULT_TRAINER_LEVEL);

    service.saveTrainerLevel(434);

    expect(storage.getItem(TRAINER_LEVEL_KEY)).toBe('434');
    expect(service.trainerLevel()).toBe(434);
  });

  it('segue funcionando quando o armazenamento falha', () => {
    storage.setItem = () => {
      throw new Error('cota cheia');
    };
    const service = create();

    service.saveAsNew(DEFAULT_SETUP);

    expect(service.saved()).toHaveLength(1);
  });

  it('ignora conteúdo inválido no armazenamento', () => {
    storage.setItem(SAVED_POKEMON_KEY, '{quebrado');

    expect(create().saved()).toEqual([]);
  });
});
