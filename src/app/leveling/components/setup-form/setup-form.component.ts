import { Component, input, output } from '@angular/core';
import { COMBAT_RULES } from '../../models/combat-rules';
import { ActiveMove, REGION_OPTIONS, RegionFilter } from '../../models/hunt-result.model';
import { LevelingSpecies, STAT_IDS, StatId } from '../../models/leveling-dataset.model';
import { PokemonSetup } from '../../models/pokemon-setup.model';

export const STAT_LABELS: Record<StatId, string> = {
  hp: 'HP',
  atk: 'Ataque',
  def: 'Defesa',
  spa: 'At. Esp.',
  spd: 'Def. Esp.',
  spe: 'Velocidade',
};

/** Maior nível aceito nos campos; o jogo não tem limite, isto só evita números absurdos. */
const MAX_LEVEL = 5000;

/** Formulário do Pokémon: espécie, nível, treinador, qualidade, shiny, IVs, habilidade e região. */
@Component({
  selector: 'app-setup-form',
  standalone: false,
  templateUrl: './setup-form.component.html',
  styleUrl: './setup-form.component.scss',
})
export class SetupFormComponent {
  readonly species = input.required<readonly LevelingSpecies[]>();
  readonly setup = input.required<PokemonSetup>();
  readonly trainerLevel = input.required<number>();
  /** Golpes ativos no nível, para escolher uma habilidade só. */
  readonly moves = input.required<readonly ActiveMove[]>();
  readonly skillId = input.required<string>();
  readonly region = input.required<RegionFilter>();

  readonly pokemonPick = output<string>();
  readonly browseAll = output<void>();
  readonly setupChange = output<Partial<PokemonSetup>>();
  readonly trainerLevelChange = output<number>();
  readonly skillChange = output<string>();
  readonly regionChange = output<RegionFilter>();

  protected readonly statIds = STAT_IDS;
  protected readonly statLabels = STAT_LABELS;
  protected readonly regionOptions = REGION_OPTIONS;
  protected readonly rules = COMBAT_RULES;

  onLevel(event: Event): void {
    const level = this.readInteger(event, 1, MAX_LEVEL);
    if (level !== null) {
      this.setupChange.emit({ level });
    }
  }

  onTrainerLevel(event: Event): void {
    const level = this.readInteger(event, 1, MAX_LEVEL);
    if (level !== null) {
      this.trainerLevelChange.emit(level);
    }
  }

  onQuality(event: Event): void {
    const value = this.readNumber(event);
    if (value !== null) {
      const { minQuality, maxQuality } = COMBAT_RULES;
      this.setupChange.emit({ quality: Math.min(maxQuality, Math.max(minQuality, value)) });
    }
  }

  onShiny(event: Event): void {
    this.setupChange.emit({ shiny: (event.target as HTMLInputElement).checked });
  }

  onIv(stat: StatId, event: Event): void {
    const value = this.readInteger(event, COMBAT_RULES.minIv, COMBAT_RULES.maxIv);
    if (value !== null) {
      this.setupChange.emit({ iv: { ...this.setup().iv, [stat]: value } });
    }
  }

  onSkill(event: Event): void {
    this.skillChange.emit((event.target as HTMLSelectElement).value);
  }

  /** Campo vazio ou inválido não muda nada: o usuário ainda está digitando. */
  private readNumber(event: Event): number | null {
    const raw = (event.target as HTMLInputElement).value.replace(',', '.');
    const value = Number(raw);
    return raw === '' || Number.isNaN(value) ? null : value;
  }

  private readInteger(event: Event, min: number, max: number): number | null {
    const value = this.readNumber(event);
    return value === null ? null : Math.min(max, Math.max(min, Math.round(value)));
  }
}
