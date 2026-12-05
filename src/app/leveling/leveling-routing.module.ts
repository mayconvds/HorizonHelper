import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LevelingPageComponent } from './pages/leveling-page/leveling-page.component';

const routes: Routes = [{ path: '', component: LevelingPageComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LevelingRoutingModule {}
