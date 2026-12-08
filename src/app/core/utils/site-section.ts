/** Seções do site; o Bônus de EXP não tem link na barra do topo, só na faixa abaixo dela. */
export type SiteSection = 'ranking' | 'leveling' | 'hunting' | 'bonus';

/** Caminho de cada seção que não é uma aba do ranking. */
const SECTION_PATHS: Readonly<Record<Exclude<SiteSection, 'ranking'>, string>> = {
  leveling: '/onde-upar',
  hunting: '/onde-cacar',
  bonus: '/bonus-exp',
};

/**
 * Descobre a seção de uma URL do app. Tudo que não é uma das outras seções é uma aba do
 * Ranking por tipo (`/geral`, `/fogo`…), porque a rota `:groupId` aceita qualquer id.
 *
 * @param url URL depois dos redirecionamentos, com ou sem query e fragmento.
 * @returns A seção a destacar na barra do topo.
 */
export function siteSectionOf(url: string): SiteSection {
  const path = url.split(/[?#]/)[0];
  const section = (Object.keys(SECTION_PATHS) as (keyof typeof SECTION_PATHS)[]).find(
    (key) => SECTION_PATHS[key] === path,
  );
  return section ?? 'ranking';
}
