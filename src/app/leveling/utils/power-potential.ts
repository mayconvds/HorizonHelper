import { PowerPotential } from '../models/power-potential.model';

/** O que mais sobe o Poder: IV, qualidade, só um deles (o outro já está no máximo) ou nenhum. */
export type PotentialFocus = 'quality' | 'iv' | 'onlyQuality' | 'onlyIv' | 'maxed';

/** Números do bloco "Potencial de poder", prontos para a tela. */
export interface PotentialView {
  /** Poder de hoje em % do máximo, arredondado. */
  percentOfMax: number;
  /** Posição de cada marca na barra, em % do máximo. */
  currentLeft: number;
  ivLeft: number;
  qualityLeft: number;
  ivGain: number;
  qualityGain: number;
  maxGain: number;
  /** Ganhos em % do Poder de hoje, arredondados. */
  ivGainPercent: number;
  qualityGainPercent: number;
  maxGainPercent: number;
  focus: PotentialFocus;
  /** Quantas vezes o ganho maior vale o menor (só com focus 'quality' ou 'iv'). */
  focusRatio: number;
}

const toPercent = (part: number, whole: number) => (whole > 0 ? (part / whole) * 100 : 0);

/** Compara o Poder de hoje com o máximo e diz o que mais pesa para subir. */
export function describePotential(potential: PowerPotential): PotentialView {
  const { current, withMaxIv, withMaxQuality, max } = potential;
  const ivGain = withMaxIv - current;
  const qualityGain = withMaxQuality - current;
  return {
    percentOfMax: Math.round(toPercent(current, max)),
    currentLeft: toPercent(current, max),
    ivLeft: toPercent(withMaxIv, max),
    qualityLeft: toPercent(withMaxQuality, max),
    ivGain,
    qualityGain,
    maxGain: max - current,
    ivGainPercent: Math.round(toPercent(ivGain, current)),
    qualityGainPercent: Math.round(toPercent(qualityGain, current)),
    maxGainPercent: Math.round(toPercent(max - current, current)),
    focus: focusOf(ivGain, qualityGain),
    focusRatio:
      ivGain > 0 && qualityGain > 0
        ? Math.max(ivGain, qualityGain) / Math.min(ivGain, qualityGain)
        : 0,
  };
}

function focusOf(ivGain: number, qualityGain: number): PotentialFocus {
  if (ivGain <= 0 && qualityGain <= 0) {
    return 'maxed';
  }
  if (ivGain <= 0) {
    return 'onlyQuality';
  }
  if (qualityGain <= 0) {
    return 'onlyIv';
  }
  return qualityGain >= ivGain ? 'quality' : 'iv';
}
