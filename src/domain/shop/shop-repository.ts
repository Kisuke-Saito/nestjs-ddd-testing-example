import { Shop } from './shop';

export interface ExistingShopTel {
  tel: string;
  deleted: boolean;
}

export interface ShopRepository {
  findAllForTelCheck(): Promise<ExistingShopTel[]>;
  saveAll(shops: Shop[]): Promise<void>;
}

export const SHOP_REPOSITORY = Symbol('ShopRepository');
