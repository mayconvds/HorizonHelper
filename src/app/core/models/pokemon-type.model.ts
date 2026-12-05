/** Id de cada tipo, igual ao id da aba; usado em `--type-<id>` e nas URLs. */
export const TYPE_IDS: Readonly<Record<string, string>> = {
  Gelo: 'gelo',
  Fogo: 'fogo',
  Água: 'agua',
  Planta: 'planta',
  Elétrico: 'eletrico',
  Psíquico: 'psiquico',
  Dragão: 'dragao',
  Fantasma: 'fantasma',
  Sombrio: 'sombrio',
  Lutador: 'lutador',
  Pedra: 'pedra',
  Terra: 'terra',
  Voador: 'voador',
  Inseto: 'inseto',
  Veneno: 'veneno',
  Aço: 'aco',
  Normal: 'normal',
  Fada: 'fada',
};

/** Tipos cujo chip precisa de texto claro para manter contraste AA (ver DESIGN.md). */
export const LIGHT_TEXT_TYPES: ReadonlySet<string> = new Set([
  'Sombrio',
  'Lutador',
  'Fantasma',
  'Dragão',
  'Veneno',
  'Água',
]);

/** Variável CSS da cor de um tipo ou de uma aba. */
export const typeColor = (typeOrGroupId: string): string =>
  `var(--type-${TYPE_IDS[typeOrGroupId] ?? typeOrGroupId})`;
