/** Quanto a mais de EXP os tipos do dia ganham, em %. */
export const EXP_BONUS_PERCENT = 25;

/** Um dia da rotação do bônus de EXP: vale das 00:00 às 23:59. */
export interface ExpBonusDay {
  /** Dia da semana como no `Date.getDay()`: 0 = domingo. */
  weekday: number;
  name: string;
  /** Nome curto da lista da semana: "Segunda", "Sábado". */
  shortName: string;
  /** Nomes dos tipos como no dataset (os mesmos de `TYPE_IDS`). */
  types: readonly string[];
}

/** Rotação semanal do bônus, de segunda a domingo, como o jogo divulga. */
export const EXP_BONUS_ROTATION: readonly ExpBonusDay[] = [
  { weekday: 1, name: 'Segunda-feira', shortName: 'Segunda', types: ['Fogo', 'Água', 'Normal'] },
  { weekday: 2, name: 'Terça-feira', shortName: 'Terça', types: ['Elétrico', 'Planta'] },
  { weekday: 3, name: 'Quarta-feira', shortName: 'Quarta', types: ['Veneno', 'Gelo', 'Lutador'] },
  { weekday: 4, name: 'Quinta-feira', shortName: 'Quinta', types: ['Terra', 'Voador'] },
  { weekday: 5, name: 'Sexta-feira', shortName: 'Sexta', types: ['Psíquico', 'Pedra', 'Inseto'] },
  { weekday: 6, name: 'Sábado', shortName: 'Sábado', types: ['Fantasma', 'Dragão'] },
  { weekday: 0, name: 'Domingo', shortName: 'Domingo', types: ['Sombrio', 'Aço', 'Fada'] },
];
