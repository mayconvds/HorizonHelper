import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HuntingPageComponent } from './pages/hunting-page/hunting-page.component';

const routes: Routes = [{ path: '', component: HuntingPageComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class HuntingRoutingModule {}
