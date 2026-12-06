import { ActiveMove } from '../../leveling/models/hunt-result.model';
import { LevelingSpecies } from '../../leveling/models/leveling-dataset.model';

/** Uma linha do ranking "Melhores Pokémon para caçar": uma espécie lutando contra o alvo. */
export interface HunterResult {
  species: LevelingSpecies;
  /** Golpe mais usado na luta e a efetividade dele contra o alvo. */
  mainMove: ActiveMove;
  mainEffectiveness: number;
  /** Duração da luta no pior fator aleatório. Só ordena o ranking; não aparece na tela. */
  timeMs: number;
  /** Desempate quando duas lutas duram o mesmo; também não aparece na tela. */
  hits: number;
}
