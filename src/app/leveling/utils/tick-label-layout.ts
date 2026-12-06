import { formatDecimal } from '../../shared/utils/text-format';

/** Uma marca da linha do tempo do roteiro: o nível e, se houver, a região que ele libera. */
export interface TimelineMark {
  level: number;
  /** Vazio no Nv. 1 e no Nv. 2.000, que não liberam região. */
  region: string;
  /** Posição na barra, de 0 a 100. */
  percent: number;
}

/** Rótulo já posicionado; junta as marcas que não cabem nem em duas linhas. */
export interface TickLabel {
  /** Borda esquerda do rótulo, em px a partir do início da barra. */
  left: number;
  /** Linha do rótulo: 0 logo abaixo da barra, 1 embaixo dela. */
  row: number;
  /** "Johto · Hoenn"; vazio no rótulo do Nv. 1 e do Nv. 2.000. */
  regionsText: string;
  /** "Nv. 150 · 300". */
  levelsText: string;
}

/** Medidas usadas para estimar a largura de um rótulo sem medir o DOM. */
export interface TickLabelMetrics {
  /** Largura média de um caractere do rótulo, em px (com folga, para errar juntando a mais). */
  charWidth: number;
  /** Espaço mínimo entre dois rótulos da mesma linha, em px. */
  gap: number;
}

/** Os rótulos alternam entre duas linhas antes de precisar juntar marcas. */
const ROW_COUNT = 2;

/** Separador entre regiões e entre níveis de um rótulo agrupado. */
export const TICK_LABEL_SEPARATOR = ' · ';

interface PlacedGroup {
  marks: TimelineMark[];
  center: number;
  width: number;
  left: number;
}

function regionsText(marks: readonly TimelineMark[]): string {
  return marks
    .map((mark) => mark.region)
    .filter(Boolean)
    .join(TICK_LABEL_SEPARATOR);
}

function levelsText(marks: readonly TimelineMark[]): string {
  return `Nv. ${marks.map((mark) => formatDecimal(mark.level)).join(TICK_LABEL_SEPARATOR)}`;
}

function estimateWidth(marks: readonly TimelineMark[], metrics: TickLabelMetrics): number {
  return Math.max(regionsText(marks).length, levelsText(marks).length) * metrics.charWidth;
}

function place(marks: TimelineMark[], barWidth: number, metrics: TickLabelMetrics): PlacedGroup {
  const center =
    marks.reduce((total, mark) => total + (mark.percent / 100) * barWidth, 0) / marks.length;
  const width = estimateWidth(marks, metrics);
  const left = Math.min(Math.max(center - width / 2, 0), Math.max(barWidth - width, 0));
  return { marks, center, width, left };
}

function fitsAfter(
  previous: PlacedGroup | undefined,
  group: PlacedGroup,
  metrics: TickLabelMetrics,
): boolean {
  return !previous || group.left >= previous.left + previous.width + metrics.gap;
}

/** Junta a marca ao último rótulo da linha; se o grupo crescer e encostar no anterior, junta também. */
function mergeInto(
  row: PlacedGroup[],
  mark: TimelineMark,
  barWidth: number,
  metrics: TickLabelMetrics,
): void {
  // As pontas (Nv. 1, Nv. 2.000) não entram em grupo: a barra já diz onde começa e termina.
  const regionMarks = (group: PlacedGroup) => group.marks.filter((entry) => entry.region);
  let merged = place([...regionMarks(row.pop()!), mark], barWidth, metrics);
  while (!fitsAfter(row.at(-1), merged, metrics)) {
    merged = place([...regionMarks(row.pop()!), ...merged.marks], barWidth, metrics);
  }
  row.push(merged);
}

/**
 * Posiciona os rótulos da linha do tempo sem sobreposição. Cada rótulo fica centrado na sua marca,
 * mas nunca sai da barra, e vai para a primeira das duas linhas onde couber. Quando não cabe em
 * nenhuma, a região se junta ao rótulo anterior ("Johto · Hoenn" sobre "Nv. 150 · 300");
 * as pontas, Nv. 1 e Nv. 2.000, ficam só com o traço.
 *
 * @param marks Marcas em ordem crescente de posição.
 * @param barWidth Largura da barra em px.
 * @param metrics Largura estimada dos caracteres e o espaço mínimo entre rótulos.
 * @returns Os rótulos, com a linha de cada um.
 */
export function layoutTickLabels(
  marks: readonly TimelineMark[],
  barWidth: number,
  metrics: TickLabelMetrics,
): TickLabel[] {
  const rows: PlacedGroup[][] = Array.from({ length: ROW_COUNT }, () => []);
  // Linha do último rótulo posto: juntar com ele mantém as regiões em ordem ("Hoenn · Sinnoh").
  let lastRow = rows[0];
  for (const mark of marks) {
    const group = place([mark], barWidth, metrics);
    const free = rows.find((row) => fitsAfter(row.at(-1), group, metrics));
    if (free) {
      free.push(group);
      lastRow = free;
    } else if (mark.region) {
      mergeInto(lastRow, mark, barWidth, metrics);
    }
  }
  return rows.flatMap((row, rowIndex) =>
    row.map((group) => ({
      left: group.left,
      row: rowIndex,
      regionsText: regionsText(group.marks),
      levelsText: levelsText(group.marks),
    })),
  );
}
