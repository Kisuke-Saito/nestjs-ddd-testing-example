import { Module } from '@nestjs/common';
import { PrismaService } from './infra/prisma.service';
import {
  PrismaShopRepository,
  shopRepositoryProvider,
} from './infra/shop.repository';
import { UsersController } from './presentation/users.controller';
import { SystemClock } from './domain/shared/clock';
import { RegisterShopUseCase } from './application/register-shop.usecase';

@Module({
  controllers: [UsersController],
  providers: [
    PrismaService,
    shopRepositoryProvider,
    {
      provide: RegisterShopUseCase,
      useFactory: (repo: PrismaShopRepository) =>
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
