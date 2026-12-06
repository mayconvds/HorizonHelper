import { Component, computed, input } from '@angular/core';
import { COMBAT_RULES } from '../../../leveling/models/combat-rules';
import { LevelingHunt, LevelingSpecies } from '../../../leveling/models/leveling-dataset.model';
import { dexNumber, formatDecimal, joinWithAnd } from '../../../shared/utils/text-format';

/** Ficha do alvo: em que mapa ele aparece, que treinador libera o mapa, vida e EXP. */
@Component({
  selector: 'app-target-sheet',
  standalone: false,
  templateUrl: './target-sheet.component.html',
  styleUrl: './target-sheet.component.scss',
})
export class TargetSheetComponent {
  readonly species = input.required<LevelingSpecies>();
  /** Hunts em que ele aparece, a que libera antes primeiro; vazio = nenhuma. */
  readonly hunts = input.required<LevelingHunt[]>();
  readonly wildHp = input.required<number>();

  protected readonly dex = computed(() => dexNumber(this.species().id));
  protected readonly mainHunt = computed(() => this.hunts()[0]);
  protected readonly vipExp = computed(() =>
    Math.round((this.mainHunt()?.expPerKill ?? 0) * COMBAT_RULES.vipExpMultiplier),
  );
  /** "Colmeia dos Burmy (Sinnoh, treinador Nv. 600)" para cada hunt além da primeira. */
  protected readonly otherHunts = computed(() =>
    joinWithAnd(
      this.hunts()
        .slice(1)
        .map(
          (hunt) =>
            `${hunt.name} (${hunt.region}, treinador Nv. ${formatDecimal(hunt.unlockLevel)})`,
        ),
    ),
  );
}
