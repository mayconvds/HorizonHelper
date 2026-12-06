import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';
import { HunterRowComponent } from './components/hunter-row/hunter-row.component';
import { TargetSheetComponent } from './components/target-sheet/target-sheet.component';
import { HuntingRoutingModule } from './hunting-routing.module';
import { HuntingPageComponent } from './pages/hunting-page/hunting-page.component';

/** "Onde caçar": onde um Pokémon aparece e quais Pokémon o caçam melhor. */
@NgModule({
  declarations: [HunterRowComponent, HuntingPageComponent, TargetSheetComponent],
  imports: [CommonModule, SharedModule, HuntingRoutingModule],
})
export class HuntingModule {}
