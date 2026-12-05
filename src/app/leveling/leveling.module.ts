import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';
import { BestHuntComponent } from './components/best-hunt/best-hunt.component';
import { HuntRowComponent } from './components/hunt-row/hunt-row.component';
import { PokedexDialogComponent } from './components/pokedex-dialog/pokedex-dialog.component';
import { PokemonPickerComponent } from './components/pokemon-picker/pokemon-picker.component';
import { PokemonSummaryComponent } from './components/pokemon-summary/pokemon-summary.component';
import { SavedPokemonBarComponent } from './components/saved-pokemon-bar/saved-pokemon-bar.component';
import { SetupFormComponent } from './components/setup-form/setup-form.component';
import { LevelingRoutingModule } from './leveling-routing.module';
import { LevelingPageComponent } from './pages/leveling-page/leveling-page.component';

/** "Onde upar": escolhe o Pokémon e mostra o ranking de hunts com hits, abates e EXP. */
@NgModule({
  declarations: [
    BestHuntComponent,
    HuntRowComponent,
    LevelingPageComponent,
    PokedexDialogComponent,
    PokemonPickerComponent,
    PokemonSummaryComponent,
    SavedPokemonBarComponent,
    SetupFormComponent,
  ],
  imports: [CommonModule, SharedModule, LevelingRoutingModule],
})
export class LevelingModule {}
