import { Component, input, output } from '@angular/core';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

/** Grupo de botões em pílula onde só um fica selecionado (ordem, medida). */
@Component({
  selector: 'app-segmented-control',
  standalone: false,
  templateUrl: './segmented-control.component.html',
  styleUrl: './segmented-control.component.scss',
})
export class SegmentedControlComponent<T extends string> {
  readonly label = input.required<string>();
  /** Texto curto mostrado antes dos botões; vazio para não mostrar. */
  readonly caption = input('');
  readonly options = input.required<readonly SegmentOption<T>[]>();
  readonly value = input.required<T>();
  readonly valueChange = output<T>();
}
