import { TickLabel, TimelineMark, layoutTickLabels } from './tick-label-layout';

const METRICS = { charWidth: 6, gap: 8 };
const REGIONS = ['Johto', 'Hoenn', 'Sinnoh', 'Unova'];

const byLevel: TimelineMark[] = [
  { level: 1, region: '', percent: 0 },
  { level: 150, region: 'Johto', percent: 7.5 },
  { level: 300, region: 'Hoenn', percent: 15 },
  { level: 600, region: 'Sinnoh', percent: 30 },
  { level: 900, region: 'Unova', percent: 45 },
  { level: 2000, region: '', percent: 100 },
];

/** Na escala por tempo as regiões liberam quase no começo. */
const byTime: TimelineMark[] = [
  { level: 1, region: '', percent: 0 },
  { level: 150, region: 'Johto', percent: 0.4 },
  { level: 300, region: 'Hoenn', percent: 1.2 },
  { level: 600, region: 'Sinnoh', percent: 5 },
  { level: 900, region: 'Unova', percent: 16 },
  { level: 2000, region: '', percent: 100 },
];

const width = (label: TickLabel) =>
  Math.max(label.regionsText.length, label.levelsText.length) * METRICS.charWidth;

function expectNoOverlap(labels: TickLabel[], barWidth: number): void {
  for (const row of [0, 1]) {
    const inRow = labels.filter((label) => label.row === row);
    inRow.forEach((label, index) => {
      expect(label.left).toBeGreaterThanOrEqual(0);
      expect(label.left + width(label)).toBeLessThanOrEqual(barWidth);
      if (index > 0) {
        const previous = inRow[index - 1];
        expect(label.left).toBeGreaterThanOrEqual(previous.left + width(previous) + METRICS.gap);
      }
    });
  }
}

const shownRegions = (labels: TickLabel[]) =>
  labels.flatMap((label) => label.regionsText.split(' · ').filter(Boolean)).sort();

describe('layoutTickLabels', () => {
  it('com espaço, cada marca tem o seu rótulo numa linha só, dentro da barra', () => {
    const labels = layoutTickLabels(byLevel, 1200, METRICS);

    expect(labels.map((label) => label.regionsText)).toEqual(['', ...REGIONS, '']);
    expect(labels.every((label) => label.row === 0)).toBe(true);
    expect(labels.at(-1)!.levelsText).toBe('Nv. 2.000');
    expectNoOverlap(labels, 1200);
  });

  it('no celular alterna as duas linhas e mostra todas as regiões sem sobreposição', () => {
    const labels = layoutTickLabels(byLevel, 320, METRICS);

    expect(labels.some((label) => label.row === 1)).toBe(true);
    expect(shownRegions(labels)).toEqual([...REGIONS].sort());
    expectNoOverlap(labels, 320);
  });

  it('regiões amontoadas no começo viram um rótulo só, sem o Nv. 1 junto', () => {
    const labels = layoutTickLabels(byTime, 320, METRICS);

    expect(shownRegions(labels)).toEqual([...REGIONS].sort());
    expect(labels.some((label) => label.regionsText.includes(' · '))).toBe(true);
    // Só junta vizinhas: cada rótulo é um trecho seguido da lista de regiões.
    labels
      .map((label) => label.regionsText)
      .filter(Boolean)
      .forEach((text) => expect(REGIONS.join(' · ')).toContain(text));
    expect(labels.every((label) => !label.levelsText.startsWith('Nv. 1 ·'))).toBe(true);
    expectNoOverlap(labels, 320);
  });
});
