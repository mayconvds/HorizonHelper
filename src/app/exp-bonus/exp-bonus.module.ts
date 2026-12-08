import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';
import { ExpBonusRoutingModule } from './exp-bonus-routing.module';
import { ExpBonusPageComponent } from './pages/exp-bonus-page/exp-bonus-page.component';

/** "Bônus de EXP": a rotação semanal de +25% de EXP por tipo. */
@NgModule({
  declarations: [ExpBonusPageComponent],
  imports: [CommonModule, SharedModule, ExpBonusRoutingModule],
})
export class ExpBonusModule {}
