import { Clock } from '../domain/shared/clock';
import { IDGenerator } from '../domain/shared/id-generator';
import { Shop } from '../domain/shop/shop';
import { ShopRepository } from '../domain/shop/shop-repository';
import { validateShopTels } from '../domain/shop/shop-tel-validator';

export interface RegisterShopInput {
  shops: { name: string; tel: string }[];
}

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
