import { Shop } from './shop';

/** 電話番号重複チェックに必要な最小限の既存店舗情報。 */
export interface ExistingShopTel {
  tel: string;
  deleted: boolean;
}

/**
 * 店舗リポジトリのインターフェース（ポート）。
 * ユースケースはこの抽象にのみ依存し、Prisma 実装は infra 層に置く。
 */
export interface ShopRepository {
  findAllForTelCheck(): Promise<ExistingShopTel[]>;
  saveAll(shops: Shop[]): Promise<void>;
}

/** DI トークン（Nest のプロバイダ解決用）。 */
export const SHOP_REPOSITORY = Symbol('ShopRepository');
