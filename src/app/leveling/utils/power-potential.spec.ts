import { describePotential } from './power-potential';

describe('describePotential', () => {
  it('Torterra Nv. 682: 39% do máximo e a qualidade pesa 5,7× mais que o IV', () => {
    const view = describePotential({
      current: 32942,
      withMaxIv: 39629,
      withMaxQuality: 71060,
      max: 85548,
    });

    expect(view.percentOfMax).toBe(39);
    expect(view.ivGain).toBe(6687);
    expect(view.qualityGain).toBe(38118);
    expect(view.maxGain).toBe(52606);
    expect([view.ivGainPercent, view.qualityGainPercent, view.maxGainPercent]).toEqual([
      20, 116, 160,
    ]);
    expect(view.focus).toBe('quality');
    expect(view.focusRatio).toBeCloseTo(5.7, 1);
  });

  it('com o IV já no máximo, só a qualidade sobe o Poder', () => {
    const view = describePotential({ current: 100, withMaxIv: 100, withMaxQuality: 150, max: 150 });

    expect(view.focus).toBe('onlyQuality');
    expect(view.focusRatio).toBe(0);
  });

  it('com IV e qualidade no máximo, não há o que subir', () => {
    const view = describePotential({ current: 200, withMaxIv: 200, withMaxQuality: 200, max: 200 });

    expect(view.focus).toBe('maxed');
    expect(view.percentOfMax).toBe(100);
  });
});
