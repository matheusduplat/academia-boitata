import { Module, type DynamicModule } from '@nestjs/common'
import { APP_FILTER, APP_GUARD } from '@nestjs/core'
import { ComumModule } from './comum/comum.module.ts'
import type { Config } from './comum/config.ts'
import type { Enviar } from './comum/email.ts'
import { ErrosFilter } from './comum/erros.filter.ts'
import { OrigemGuard } from './comum/origem.guard.ts'
import { ContasModule } from './contas/contas.module.ts'
import { PartidasModule } from './partidas/partidas.module.ts'
import { SiteController } from './site/site.controller.ts'

@Module({})
export class AppModule {
  static com(config: Config, enviar: Enviar | null): DynamicModule {
    return {
      module: AppModule,
      imports: [ComumModule.com(config, enviar), ContasModule, PartidasModule],
      controllers: [SiteController],
      providers: [{ provide: APP_FILTER, useClass: ErrosFilter }, { provide: APP_GUARD, useClass: OrigemGuard }],
    }
  }
}
