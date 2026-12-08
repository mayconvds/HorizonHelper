import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DEFAULT_GROUP_ID } from './core/models/ranking-dataset.model';

/** Recuo da rolagem até uma âncora: o mesmo `scroll-padding-top` do CSS, que desconta a barra do topo. */
function anchorScrollOffset(): [number, number] {
  return [0, parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0];
}

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: DEFAULT_GROUP_ID },
  // Antes do ranking: a rota `:groupId` do ranking aceitaria "onde-upar", "onde-cacar" e "bonus-exp" como id de aba.
  {
    path: 'onde-upar',
    loadChildren: () => import('./leveling/leveling.module').then((m) => m.LevelingModule),
  },
  {
    path: 'onde-cacar',
    loadChildren: () => import('./hunting/hunting.module').then((m) => m.HuntingModule),
  },
  {
    path: 'bonus-exp',
    loadChildren: () => import('./exp-bonus/exp-bonus.module').then((m) => m.ExpBonusModule),
  },
  { path: '', loadChildren: () => import('./ranking/ranking.module').then((m) => m.RankingModule) },
  { path: '**', redirectTo: DEFAULT_GROUP_ID },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      anchorScrolling: 'enabled',
      scrollPositionRestoration: 'enabled',
      scrollOffset: anchorScrollOffset,
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
