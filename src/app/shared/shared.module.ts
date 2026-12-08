import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DecimalPtPipe } from './pipes/decimal-pt.pipe';
import { ExpBonusStripComponent } from './components/exp-bonus-strip/exp-bonus-strip.component';
import { LoadErrorComponent } from './components/load-error/load-error.component';
import { SegmentedControlComponent } from './components/segmented-control/segmented-control.component';
import { SpriteComponent } from './components/sprite/sprite.component';
import { TypeChipComponent } from './components/type-chip/type-chip.component';

const SHARED_DECLARATIONS = [
  DecimalPtPipe,
  ExpBonusStripComponent,
  LoadErrorComponent,
  SegmentedControlComponent,
  SpriteComponent,
  TypeChipComponent,
];

/** Componentes e pipes reutilizáveis, sem regra de negócio. */
@NgModule({
  declarations: SHARED_DECLARATIONS,
  imports: [CommonModule, RouterModule],
  exports: SHARED_DECLARATIONS,
})
export class SharedModule {}
