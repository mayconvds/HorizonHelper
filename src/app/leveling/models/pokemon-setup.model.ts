import { Stats } from './leveling-dataset.model';

/** Configuração do Pokémon do jogador, como na tela do jogo. */
export interface PokemonSetup {
  /** Nome da espécie, igual ao do dataset. */
  name: string;
  level: number;
  /** Qualidade da captura (ex.: 2,71 = Mítica). */
  quality: number;
  shiny: boolean;
  iv: Stats;
}

/** Configuração guardada no navegador; o id permite várias do mesmo Pokémon. */
export interface SavedPokemon extends PokemonSetup {
  id: string;
}

/** Configuração inicial de quem ainda não salvou nada. */
export const DEFAULT_SETUP: PokemonSetup = {
  name: 'Charizard',
  level: 100,
  quality: 1,
  shiny: false,
  iv: { hp: 16, atk: 16, def: 16, spa: 16, spd: 16, spe: 16 },
};

export const DEFAULT_TRAINER_LEVEL = 100;
