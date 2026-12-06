import { Directive, ElementRef, inject, input } from '@angular/core';
import { TooltipContent, TooltipService } from '../services/tooltip.service';

/** Abre o tooltip com mouse, toque ou foco do teclado, e fecha ao sair. */
@Directive({
  selector: '[appTooltip]',
  standalone: false,
  host: {
    '(pointermove)': 'showAtPointer($event)',
    '(pointerleave)': 'tooltip.hide()',
    '(click)': 'showOnTap($event)',
    '(focus)': 'showAtElement()',
    '(blur)': 'tooltip.hide()',
  },
})
export class TooltipTriggerDirective {
  protected readonly tooltip = inject(TooltipService);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly appTooltip = input.required<TooltipContent>();
  /** Falso em links: o clique (ou toque) segue o link e o tooltip fica só no hover e no foco. */
  readonly tooltipOnTap = input(true);

  protected showAtPointer(event: PointerEvent): void {
    this.tooltip.show(this.appTooltip(), event.clientX, event.clientY);
  }

  /** No toque não existe hover: o toque abre o tooltip em vez de seguir um link do elemento. */
  protected showOnTap(event: MouseEvent): void {
    if (!this.tooltipOnTap()) {
      return;
    }
    event.preventDefault();
    this.tooltip.show(this.appTooltip(), event.clientX, event.clientY);
  }

  protected showAtElement(): void {
    const box = this.element.nativeElement.getBoundingClientRect();
    this.tooltip.show(this.appTooltip(), box.left + box.width / 2, box.top);
  }
}
