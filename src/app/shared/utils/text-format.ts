/** Número no formato brasileiro com até uma casa decimal: `1.035`, `165,7`. */
export function formatDecimal(value: number): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
}

/** Número no formato brasileiro com casas decimais fixas: `formatFixed(2.7, 2)` → `2,70`. */
export function formatFixed(value: number, fractionDigits: number): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

/**
 * Lê um campo com máscara de casas fixas, que enche da direita para a esquerda como valor
 * em dinheiro: digitar `2`, `7`, `1` dá `0,02` → `0,27` → `2,71`. Dígitos além de `maxDigits`
 * são ignorados.
 */
export function readFixedMask(text: string, fractionDigits: number, maxDigits: number): number {
  const digits = text.replace(/\D/g, '').replace(/^0+/, '').slice(0, maxDigits);
  return Number(digits || '0') / 10 ** fractionDigits;
}

/** Junta itens como numa frase: `A`, `A e B`, `A, B e C`. */
export function joinWithAnd(items: readonly string[]): string {
  if (items.length < 2) {
    return items.join('');
  }
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

/** Forma comparável de um nome para a busca: sem acento, sem pontuação, minúscula. */
export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/** Slug de um nome de Pokémon, igual ao da folha de sprites: `Mr. Mime` → `mr-mime`. */
export function toSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Número da Pokédex com três dígitos: `6` → `006`. */
export function dexNumber(id: number): string {
  return String(id).padStart(3, '0');
}
