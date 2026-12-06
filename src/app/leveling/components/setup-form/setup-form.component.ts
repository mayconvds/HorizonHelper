import { Component, input, output } from '@angular/core';
import { COMBAT_RULES } from '../../models/combat-rules';
import { ActiveMove, REGION_OPTIONS, RegionFilter } from '../../models/hunt-result.model';
import { LevelingSpecies, STAT_IDS, StatId } from '../../models/leveling-dataset.model';
import { PokemonSetup } from '../../models/pokemon-setup.model';
import { formatFixed, readFixedMask } from '../../../shared/utils/text-format';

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

/** Casas decimais da qualidade, como o jogo mostra (`2,71`). */
const QUALITY_DECIMALS = 2;
/** Dígitos aceitos na máscara da qualidade: o máximo do jogo é `3,00`. */
const QUALITY_MASK_DIGITS = 3;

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

  /** Máscara `0,00`: só repassa a qualidade quando ela já está na faixa do jogo. */
  onQuality(event: Event): void {
    const field = event.target as HTMLInputElement;
    const value = readFixedMask(field.value, QUALITY_DECIMALS, QUALITY_MASK_DIGITS);
    field.value = formatFixed(value, QUALITY_DECIMALS);
    const { minQuality, maxQuality } = COMBAT_RULES;
    if (value >= minQuality && value <= maxQuality) {
      this.setupChange.emit({ quality: value });
    }
  }

  /** Ao sair do campo, um valor fora da faixa vira o limite mais próximo. */
  onQualityBlur(event: Event): void {
    const field = event.target as HTMLInputElement;
    const { minQuality, maxQuality } = COMBAT_RULES;
    const value = readFixedMask(field.value, QUALITY_DECIMALS, QUALITY_MASK_DIGITS);
    const quality = Math.min(maxQuality, Math.max(minQuality, value));
    field.value = formatFixed(quality, QUALITY_DECIMALS);
    if (quality !== this.setup().quality) {
      this.setupChange.emit({ quality });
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
