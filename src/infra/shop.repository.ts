import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Shop } from '../domain/shop/shop';
import {
  ExistingShopTel,
  ShopRepository,
} from '../domain/shop/shop-repository';
import { PrismaService } from './prisma.service';

/**
 * Prisma による ShopRepository 実装。
 *
 * PrismaClient を直接受け取る形にしておくと、
 * 統合テスト(Testcontainers)からは「コンテナに繋いだ PrismaClient」を、
 * 本番(Nest)からは PrismaService を、そのまま渡せる。
 */
@Injectable()
export class PrismaShopRepository implements ShopRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAllForTelCheck(): Promise<ExistingShopTel[]> {
    return this.prisma.shop.findMany({
      select: { tel: true, deleted: true },
    });
  }

  async saveAll(shops: Shop[]): Promise<void> {
    await this.prisma.$transaction(
      shops.map((s) =>
        this.prisma.shop.create({
          data: {
            id: s.id,
            name: s.name,
            tel: s.tel,
            deleted: s.deleted,
            createdAt: s.createdAt,
          },
        }),
      ),
    );
  }
}

/** Nest の DI 用ファクトリ（PrismaService を注入して実体化する）。 */
export const shopRepositoryProvider = {
  provide: PrismaShopRepository,
  useFactory: (prisma: PrismaService) => new PrismaShopRepository(prisma),
  inject: [PrismaService],
};
