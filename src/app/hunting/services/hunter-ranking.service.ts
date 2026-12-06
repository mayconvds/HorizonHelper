import { Injectable, inject } from '@angular/core';
import { COMBAT_RULES } from '../../leveling/models/combat-rules';
import {
  LevelingDataset,
  LevelingHunt,
  LevelingSpecies,
} from '../../leveling/models/leveling-dataset.model';
import { DEFAULT_SETUP } from '../../leveling/models/pokemon-setup.model';
import { DamageCalculatorService } from '../../leveling/services/damage-calculator.service';
import { HuntRankingService } from '../../leveling/services/hunt-ranking.service';
import { HunterResult } from '../models/hunter-result.model';

/** "Onde caçar": em que hunts um Pokémon aparece e quais espécies o derrubam mais rápido. */
@Injectable({ providedIn: 'root' })
export class HunterRankingService {
  private readonly fights = inject(HuntRankingService);
  private readonly damage = inject(DamageCalculatorService);

  /** Hunts em que a espécie aparece: a que libera antes primeiro e, no empate, pelo nome. */
  huntsOf(dataset: LevelingDataset, target: LevelingSpecies): LevelingHunt[] {
    return dataset.hunts
      .filter((hunt) => hunt.speciesId === target.id)
      .sort((a, b) => a.unlockLevel - b.unlockLevel || a.name.localeCompare(b.name, 'pt-BR'));
  }

  /**
   * Comparação geral pedida pelo usuário: sem nível, qualidade nem IV para preencher. Toda espécie
   * luta contra o alvo nas mesmas condições (nível do selvagem, IV 16, qualidade 1, sem shiny), então
   * só pesam atributos base, golpes e tipo. Ordem: luta mais curta no pior fator aleatório; no
   * empate, menos hits; depois, o número da Pokédex, para a ordem não depender do dataset.
   */
  rank(dataset: LevelingDataset, target: LevelingSpecies): HunterResult[] {
    const defender = this.fights.wild(target);
    return dataset.species
      .map((species) => {
        const attacker = this.fights.attacker(dataset, species, {
          ...DEFAULT_SETUP,
          name: species.name,
          level: target.huntLevel,
        });
        const fight = this.damage.simulateKill(
          dataset.typeChart,
          attacker,
          defender,
          COMBAT_RULES.damage.randomMin,
        );
        return {
          species,
          mainMove: fight.mainMove,
          mainEffectiveness: fight.mainEffectiveness,
          timeMs: fight.timeMs,
          hits: fight.hits,
        };
      })
      .sort((a, b) => a.timeMs - b.timeMs || a.hits - b.hits || a.species.id - b.species.id);
  }
}
