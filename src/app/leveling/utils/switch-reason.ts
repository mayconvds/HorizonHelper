import { formatDecimal } from '../../shared/utils/text-format';
import { REGION_OPTIONS } from '../models/hunt-result.model';
import { RouteStage } from '../models/leveling-route.model';

/** Ordem das regiões no mapa do jogo, a mesma do filtro de região (sem a opção "Todas"). */
const REGION_ORDER: readonly string[] = REGION_OPTIONS.map((option) => option.value).filter(
  (region) => region !== '',
);

/** R7: por que a troca acontece, quando dá para dizer em poucas palavras; senão, vazio. */
export function switchReason(
  previous: RouteStage,
  stage: RouteStage,
  regionUnlocks: Record<string, number>,
): string {
  const from = REGION_ORDER.indexOf(previous.hunt.region);
  const to = REGION_ORDER.indexOf(stage.hunt.region);
  if (to > from) {
    return `${stage.hunt.region} liberada no Nv. ${formatDecimal(regionUnlocks[stage.hunt.region])}`;
  }
  return to < from ? `volta para ${stage.hunt.region}` : '';
}
