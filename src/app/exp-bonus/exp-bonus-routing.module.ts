import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ExpBonusPageComponent } from './pages/exp-bonus-page/exp-bonus-page.component';

const routes: Routes = [{ path: '', component: ExpBonusPageComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ExpBonusRoutingModule {}
