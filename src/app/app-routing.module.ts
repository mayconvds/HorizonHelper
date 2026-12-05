import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DEFAULT_GROUP_ID } from './core/models/ranking-dataset.model';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: DEFAULT_GROUP_ID },
  { path: '', loadChildren: () => import('./ranking/ranking.module').then((m) => m.RankingModule) },
  { path: '**', redirectTo: DEFAULT_GROUP_ID },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      anchorScrolling: 'enabled',
      scrollPositionRestoration: 'enabled',
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
