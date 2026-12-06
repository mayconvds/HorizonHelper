import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';
import { BestHuntComponent } from './components/best-hunt/best-hunt.component';
import { HuntRowComponent } from './components/hunt-row/hunt-row.component';
import { LevelingRouteComponent } from './components/leveling-route/leveling-route.component';
import { LevelingSkeletonComponent } from './components/leveling-skeleton/leveling-skeleton.component';
import { PokemonSummaryComponent } from './components/pokemon-summary/pokemon-summary.component';
import { RouteStageComponent } from './components/route-stage/route-stage.component';
import { SavedPokemonBarComponent } from './components/saved-pokemon-bar/saved-pokemon-bar.component';
import { SetupFormComponent } from './components/setup-form/setup-form.component';
import { LevelingRoutingModule } from './leveling-routing.module';
import { LevelingPageComponent } from './pages/leveling-page/leveling-page.component';
import { PokemonPickerModule } from './pokemon-picker.module';

/** "Onde upar": escolhe o Pokémon e mostra o ranking de hunts com hits, abates e EXP. */
@NgModule({
  declarations: [
    BestHuntComponent,
    HuntRowComponent,
    LevelingPageComponent,
    LevelingRouteComponent,
    LevelingSkeletonComponent,
    PokemonSummaryComponent,
    RouteStageComponent,
    SavedPokemonBarComponent,
    SetupFormComponent,
  ],
  imports: [CommonModule, SharedModule, PokemonPickerModule, LevelingRoutingModule],
})
export class LevelingModule {}
