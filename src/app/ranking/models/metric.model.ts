/** Medidas que o gráfico e os cartões podem usar para ordenar. */
export type MetricId = 'total' | 'average' | 'strongest' | 'sameType' | 'combat';

export type SortOrder = 'desc' | 'asc';

export interface MetricOption {
  value: MetricId;
  /** Texto do botão. */
  label: string;
  /** Nome da medida dentro de frases, em minúscula. */
  name: string;
  /** Explicação curta mostrada abaixo do gráfico. */
  note: string;
}

export const DEFAULT_METRIC: MetricId = 'combat';
export const DEFAULT_ORDER: SortOrder = 'desc';

export const METRIC_OPTIONS: readonly MetricOption[] = [
  {
    value: 'total',
    label: 'Soma (até 16 golpes)',
    name: 'soma de poder',
    note: 'Cada bloco da barra é um golpe, na cor do tipo dele. Passe o mouse ou toque em um bloco para ver nome, tipo, poder e recarga.',
  },
  {
    value: 'average',
    label: 'Média por golpe',
    name: 'média por golpe',
    note: 'Média do poder dos golpes usados. Favorece quem tem poucos golpes, mas fortes.',
  },
  {
    value: 'strongest',
    label: 'Golpe mais forte',
    name: 'golpe mais forte',
    note: 'O golpe de maior poder de cada um, na cor do tipo dele.',
  },
  {
    value: 'sameType',
    label: 'Só golpes do tipo',
    name: 'só golpes do tipo',
    note: 'Soma só dos golpes do tipo da aba (na aba Geral, dos tipos do próprio Pokémon). Empate é decidido pelo golpe do tipo mais forte.',
  },
  {
    value: 'combat',
    label: 'Nota de combate',
    name: 'nota de combate',
    note: 'Cada bloco é a parte do dano que vem de um golpe, na cor do tipo dele. Passe o mouse ou toque para ver o golpe.',
  },
];

export const SORT_OPTIONS: readonly { value: SortOrder; label: string }[] = [
  { value: 'desc', label: 'Do mais forte ao mais fraco' },
  { value: 'asc', label: 'Do mais fraco ao mais forte' },
];

/** Opção completa de uma medida. */
export const metricOption = (metric: MetricId): MetricOption =>
  METRIC_OPTIONS.find((option) => option.value === metric) ?? METRIC_OPTIONS[0];
