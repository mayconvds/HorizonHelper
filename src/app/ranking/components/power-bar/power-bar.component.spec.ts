import { TestBed } from '@angular/core/testing';
import { MoveData } from '../../../core/models/ranking-dataset.model';
import { TooltipTriggerDirective } from '../../directives/tooltip-trigger.directive';
import { BarSegment } from '../../models/ranked-pokemon.model';
import { TooltipService } from '../../services/tooltip.service';
import { PowerBarComponent } from './power-bar.component';

const PSYSTRIKE: MoveData = {
  level: 100,
  name: 'Psystrike',
  type: 'Psíquico',
  category: 'Especial',
  power: 100,
  cooldown: '3 s',
  range: '3 casas',
};

describe('PowerBarComponent', () => {
  async function render(segments: BarSegment[], fillPercent = 50) {
    await TestBed.configureTestingModule({
      declarations: [PowerBarComponent, TooltipTriggerDirective],
    }).compileComponents();
    const fixture = TestBed.createComponent(PowerBarComponent);
    fixture.componentRef.setInput('segments', segments);
    fixture.componentRef.setInput('fillPercent', fillPercent);
    fixture.detectChanges();
    return fixture;
  }

  it('preenche o trilho e desenha um bloco por golpe na cor do tipo', async () => {
    const fixture = await render([
      { widthPercent: 60, type: 'Psíquico', move: PSYSTRIKE },
      { widthPercent: 40, type: null, move: null },
    ]);
    const element = fixture.nativeElement as HTMLElement;
    const segments = element.querySelectorAll<HTMLElement>('.power-bar__segment');

    expect(element.querySelector<HTMLElement>('.power-bar__fill')!.style.width).toBe('50%');
    expect(segments).toHaveLength(2);
    expect(segments[0].style.width).toBe('60%');
    expect(segments[0].style.background).toContain('--type-psiquico');
    expect(segments[1].style.background).toContain('--color-theme');
  });

  it('abre o tooltip do golpe ao passar o mouse e fecha ao sair', async () => {
    const fixture = await render([{ widthPercent: 100, type: 'Psíquico', move: PSYSTRIKE }]);
    const tooltip = TestBed.inject(TooltipService);
    const segment = (fixture.nativeElement as HTMLElement).querySelector(
      '.power-bar__segment--move',
    )!;

    segment.dispatchEvent(new MouseEvent('pointermove', { clientX: 30, clientY: 40 }));
    expect(tooltip.state()).toEqual({ content: { kind: 'move', move: PSYSTRIKE }, x: 30, y: 40 });

    segment.dispatchEvent(new MouseEvent('pointerleave'));
    expect(tooltip.state()).toBeNull();
  });
});
