import { NgModule, Optional, SkipSelf } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';

/** Serviços singleton da aplicação. Importado uma única vez, no AppModule. */
@NgModule({
  providers: [provideHttpClient(withFetch())],
})
export class CoreModule {
  constructor(@Optional() @SkipSelf() parentModule?: CoreModule) {
    if (parentModule) {
      throw new Error('CoreModule já foi carregado. Importe-o só no AppModule.');
    }
  }
}
