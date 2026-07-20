import { Module } from '@nestjs/common';
import { PrismaService } from './infra/prisma.service';
import {
  PrismaShopRepository,
  shopRepositoryProvider,
} from './infra/shop.repository';
import { UsersController } from './presentation/users.controller';
import { SystemClock } from './domain/shared/clock';
import { RegisterShopUseCase } from './usecase/register-shop.usecase';

@Module({
  controllers: [UsersController],
  providers: [
    PrismaService,
    shopRepositoryProvider,
    {
      provide: RegisterShopUseCase,
      useFactory: (repo: PrismaShopRepository) =>
        // ID 生成は本番用実装を差し込む場所（サンプルでは crypto.randomUUID）。
        new RegisterShopUseCase(
          repo,
          { generate: () => crypto.randomUUID() },
          new SystemClock(),
        ),
      inject: [PrismaShopRepository],
    },
  ],
})
export class AppModule {}
