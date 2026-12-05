import { Component, computed, inject, input } from '@angular/core';
import { typeColor } from '../../../core/models/pokemon-type.model';
import { COMBAT_RULES } from '../../models/combat-rules';
import { Attacker } from '../../models/hunt-result.model';
import { LevelingSpecies, STAT_IDS, StatId } from '../../models/leveling-dataset.model';
import { PokemonSetup } from '../../models/pokemon-setup.model';
import { StatCalculatorService } from '../../services/stat-calculator.service';
import { STAT_LABELS } from '../setup-form/setup-form.component';
import { dexNumber } from '../../../shared/utils/text-format';

/** IV máximo somando os seis atributos. */
const MAX_IV_TOTAL = COMBAT_RULES.maxIv * STAT_IDS.length;

/** Cor da barra de IV de cada atributo, como na tela do jogo. */
const STAT_COLORS: Record<StatId, string> = {
  hp: 'var(--color-stat-hp)',
  atk: 'var(--color-stat-attack)',
  def: 'var(--color-stat-special)',
  spa: 'var(--color-stat-special)',
  spd: 'var(--color-stat-special)',
  spe: 'var(--color-stat-speed)',
};

/** Seção "Seu Pokémon": foto, qualidade, IV, poder, vida, atributos e golpes ativos. */
@Component({
  selector: 'app-pokemon-summary',
  standalone: false,
  templateUrl: './pokemon-summary.component.html',
  styleUrl: './pokemon-summary.component.scss',
})
export class PokemonSummaryComponent {
  private readonly stats = inject(StatCalculatorService);

  readonly species = input.required<LevelingSpecies>();
  readonly setup = input.required<PokemonSetup>();
  readonly attacker = input.required<Attacker>();

  protected readonly statIds = STAT_IDS;
  protected readonly statLabels = STAT_LABELS;
  protected readonly statColors = STAT_COLORS;
  protected readonly maxIv = COMBAT_RULES.maxIv;
  protected readonly maxIvTotal = MAX_IV_TOTAL;
  protected readonly typeColor = typeColor;
  protected readonly dexNumber = dexNumber;

  /** Brilho atrás da foto na cor do tipo principal. */
  protected readonly glow = computed(() => typeColor(this.species().types[0]));

  protected readonly ivTotal = computed(() =>
    STAT_IDS.reduce((sum, stat) => sum + this.setup().iv[stat], 0),
  );
  protected readonly ivPercent = computed(() => Math.round((this.ivTotal() / MAX_IV_TOTAL) * 100));
  protected readonly qualityLabel = computed(() => this.stats.qualityLabel(this.setup().quality));
  protected readonly power = computed(() =>
    this.stats.power(this.attacker().stats, this.setup().quality),
  );
  protected readonly combatHp = computed(() => this.stats.combatHp(this.attacker().stats));
  /** Segundos entre ataques com três casas, como "1,498 s". */
  protected readonly intervalText = computed(() =>
    (this.stats.attackIntervalMs(this.attacker().stats.spe) / 1000).toLocaleString('pt-BR', {
      maximumFractionDigits: 3,
    }),
  );
}
