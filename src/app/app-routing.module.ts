import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DEFAULT_GROUP_ID } from './core/models/ranking-dataset.model';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: DEFAULT_GROUP_ID },
  // Antes do ranking: a rota `:groupId` do ranking aceitaria "onde-upar" como id de aba.
  {
    path: 'onde-upar',
    loadChildren: () => import('./leveling/leveling.module').then((m) => m.LevelingModule),
  },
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
