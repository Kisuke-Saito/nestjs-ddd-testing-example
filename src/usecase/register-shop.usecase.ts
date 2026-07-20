import { Clock } from '../domain/shared/clock';
import { IDGenerator } from '../domain/shared/id-generator';
import { Shop } from '../domain/shop/shop';
import { ShopRepository } from '../domain/shop/shop-repository';
import { validateShopTels } from '../domain/shop/shop-tel-validator';

export interface RegisterShopInput {
  shops: { name: string; tel: string }[];
}

/**
 * 店舗の一括登録ユースケース。
 *
 * 分岐:
 *  - input が空 → 何もしない（保存も呼ばない）
 *  - input内 / 既存アクティブ店舗と電話番号が重複 → BadRequestException
 *  - それ以外 → Shop を生成して saveAll
 *
 * リポジトリ・ID・時刻はすべてインターフェース経由で注入するので、
 * ユースケース単体テストでは実 DB も本物の時計も要らない。
 */
export class RegisterShopUseCase {
  constructor(
    private readonly shopRepo: ShopRepository,
    private readonly idGen: IDGenerator,
    private readonly clock: Clock,
  ) {}

  async execute(input: RegisterShopInput): Promise<Shop[]> {
    if (input.shops.length === 0) {
      return [];
    }

    const existing = await this.shopRepo.findAllForTelCheck();
    validateShopTels(input.shops, existing);

    const shops = input.shops.map((s) =>
      Shop.create(s, this.idGen, this.clock),
    );
    await this.shopRepo.saveAll(shops);
    return shops;
  }
}
