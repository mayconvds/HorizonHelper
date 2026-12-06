import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';
import { RankingRoutingModule } from './ranking-routing.module';
import { EmptySearchComponent } from './components/empty-search/empty-search.component';
import { InfoTooltipComponent } from './components/info-tooltip/info-tooltip.component';
import { MethodSectionComponent } from './components/method-section/method-section.component';
import { MetricChartComponent } from './components/metric-chart/metric-chart.component';
import { PokemonCardComponent } from './components/pokemon-card/pokemon-card.component';
import { PowerBarComponent } from './components/power-bar/power-bar.component';
import { RankingControlsComponent } from './components/ranking-controls/ranking-controls.component';
import { RankingSkeletonComponent } from './components/ranking-skeleton/ranking-skeleton.component';
import { SummaryHeaderComponent } from './components/summary-header/summary-header.component';
import { TooltipTriggerDirective } from './directives/tooltip-trigger.directive';
import { RankingPageComponent } from './pages/ranking-page/ranking-page.component';

/** Ranking por tipo: página, gráfico, cartões e tooltip. */
@NgModule({
  declarations: [
    EmptySearchComponent,
    InfoTooltipComponent,
    MethodSectionComponent,
    MetricChartComponent,
    PokemonCardComponent,
    PowerBarComponent,
    RankingControlsComponent,
    RankingPageComponent,
    RankingSkeletonComponent,
    SummaryHeaderComponent,
    TooltipTriggerDirective,
  ],
  imports: [CommonModule, SharedModule, RankingRoutingModule],
})
export class RankingModule {}
