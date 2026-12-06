/** Seções do site que a barra do topo mostra. */
export type SiteSection = 'ranking' | 'leveling' | 'hunting';

/** Caminho de cada seção que não é uma aba do ranking. */
const SECTION_PATHS: Readonly<Record<Exclude<SiteSection, 'ranking'>, string>> = {
  leveling: '/onde-upar',
  hunting: '/onde-cacar',
};

/**
 * Descobre a seção de uma URL do app. Tudo que não é "Onde upar" nem "Onde caçar" é uma aba do
 * Ranking por tipo (`/geral`, `/fogo`…), porque a rota `:groupId` aceita qualquer id.
 *
 * @param url URL depois dos redirecionamentos, com ou sem query e fragmento.
 * @returns A seção a destacar na barra do topo.
 */
export function siteSectionOf(url: string): SiteSection {
  const path = url.split(/[?#]/)[0];
  if (path === SECTION_PATHS.leveling) {
    return 'leveling';
  }
  return path === SECTION_PATHS.hunting ? 'hunting' : 'ranking';
}
