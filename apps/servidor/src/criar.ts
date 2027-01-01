import { NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'
import compression from 'compression'
import express, { type NextFunction, type Request, type Response } from 'express'
import helmet from 'helmet'
import { AppModule } from './app.module.ts'
import type { Config } from './comum/config.ts'
import type { Enviar } from './comum/email.ts'
import { ContasService } from './contas/contas.service.ts'
import { porta } from './contas/porta.ts'

/** O servidor inteiro, pronto para ligar. Os testes usam o mesmo. */
export async function criarServidor(config: Config, enviar: Enviar | null): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule.com(config, enviar), { bodyParser: false, logger: ['warn', 'error'], abortOnError: false })
  app.use(helmet({
    contentSecurityPolicy: {
      useDefaults: false,
      // O desenho da batalha monta pequenas funções na hora, e por isso precisa do unsafe-eval.
      directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'", "'unsafe-eval'"], styleSrc: ["'self'", "'unsafe-inline'"], imgSrc: ["'self'", 'data:', 'blob:'], connectSrc: ["'self'", 'data:', 'blob:'], workerSrc: ["'self'", 'blob:'], fontSrc: ["'self'", 'data:'], objectSrc: ["'none'"], baseUri: ["'self'"], frameAncestors: ["'none'"], formAction: ["'self'"] },
    },
    xFrameOptions: { action: 'deny' },
    strictTransportSecurity: config.producao && { maxAge: 31_536_000, includeSubDomains: false },
  }))
  app.use(compression())
  app.use('/api', (_: Request, r: Response, seguir: NextFunction) => { r.setHeader('Cache-Control', 'no-store'); seguir() })
  // O login recebe o corpo como veio; só a partida pode ser grande.
  app.use('/api/auth', express.raw({ type: () => true, limit: '64kb', inflate: false }))
  const comConta = porta(app.get(ContasService))
  app.use('/api/conta', comConta, express.json({ limit: '10kb', inflate: false }))
  // Sem descomprimir: um pedido pequeno poderia virar um enorme.
  app.use('/api/partida', comConta, express.json({ limit: '15mb', inflate: false }))
  if (config.telas) app.useStaticAssets(config.telas, {
    index: false, redirect: false, dotfiles: 'ignore',
    // Os arquivos mudam de nome a cada versão.
    setHeaders: (r: Response, caminho: string) => { r.setHeader('Cache-Control', /[\\/]assets[\\/]/.test(caminho) ? 'public, max-age=31536000, immutable' : 'no-cache') },
  })
  app.enableShutdownHooks()
  return app
}
