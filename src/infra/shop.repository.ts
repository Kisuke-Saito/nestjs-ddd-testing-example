import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Shop } from '../domain/shop/shop';
import {
  ExistingShopTel,
  ShopRepository,
} from '../domain/shop/shop-repository';
import { PrismaService } from './prisma.service';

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

export const shopRepositoryProvider = {
  provide: PrismaShopRepository,
  useFactory: (prisma: PrismaService) => new PrismaShopRepository(prisma),
  inject: [PrismaService],
};
