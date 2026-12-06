import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';
import { PokedexDialogComponent } from './components/pokedex-dialog/pokedex-dialog.component';
import { PokemonPickerComponent } from './components/pokemon-picker/pokemon-picker.component';

const PICKER_DECLARATIONS = [PokedexDialogComponent, PokemonPickerComponent];

/**
 * Campo do Pokémon com autocompletar e o modal "Todos os Pokémon". Módulo próprio porque o
 * Onde upar e o Onde caçar usam os dois, e importar o LevelingModule traria as rotas dele junto.
 */
@NgModule({
  declarations: PICKER_DECLARATIONS,
  imports: [CommonModule, SharedModule],
  exports: PICKER_DECLARATIONS,
})
export class PokemonPickerModule {}
