/** Número no formato brasileiro com até uma casa decimal: `1.035`, `165,7`. */
export function formatDecimal(value: number): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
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
