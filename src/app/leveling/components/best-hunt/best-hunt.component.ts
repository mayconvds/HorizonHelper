import { Component, computed, input } from '@angular/core';
import { HuntResult } from '../../models/hunt-result.model';
import { effectivenessLabel } from '../../utils/effectiveness-label';

/** Destaque do melhor lugar para upar no critério escolhido. */
@Component({
  selector: 'app-best-hunt',
  standalone: false,
  templateUrl: './best-hunt.component.html',
  styleUrl: './best-hunt.component.scss',
})
export class BestHuntComponent {
  readonly result = input.required<HuntResult>();
  /** Ex.: "Charizard Nv. 392 · maior EXP por hora". */
  readonly caption = input.required<string>();
  /** Uma habilidade foi escolhida no formulário (muda o texto "Golpe principal"). */
  readonly singleSkill = input(false);

  protected readonly effectiveness = computed(() =>
    effectivenessLabel(this.result().mainEffectiveness),
  );
}
