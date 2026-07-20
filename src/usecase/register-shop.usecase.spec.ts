import { BadRequestException } from '@nestjs/common';
import { FixedClock } from '../domain/shared/clock';
import { SequentialIdGenerator } from '../domain/shared/id-generator';
import {
  ExistingShopTel,
  ShopRepository,
} from '../domain/shop/shop-repository';
import { RegisterShopUseCase } from './register-shop.usecase';

describe('RegisterShopUseCase（ユースケース / リポジトリはモック）', () => {
  const clock = new FixedClock('2026-01-01T00:00:00.000Z');

  // リポジトリは jest.fn() のモックにして「呼ばれ方」と「戻り値」を制御する。
  const makeRepo = (existing: ExistingShopTel[]): jest.Mocked<ShopRepository> => ({
    findAllForTelCheck: jest.fn().mockResolvedValue(existing),
    saveAll: jest.fn().mockResolvedValue(undefined),
  });

  it('正常系: Shop を生成して saveAll に渡し、生成結果を返す', async () => {
    const repo = makeRepo([]);
    const usecase = new RegisterShopUseCase(
      repo,
      new SequentialIdGenerator('shop'),
      clock,
    );

    const result = await usecase.execute({
      shops: [
        { name: 'A', tel: '03-1111-1111' },
        { name: 'B', tel: '03-2222-2222' },
      ],
    });

    expect(result).toHaveLength(2);
    expect(result[0].id).toBe('shop-1');
    expect(result[1].id).toBe('shop-2');
    expect(result[0].createdAt).toEqual(
      new Date('2026-01-01T00:00:00.000Z'),
    );
    expect(repo.saveAll).toHaveBeenCalledTimes(1);
    expect(repo.saveAll).toHaveBeenCalledWith(result);
  });

  it('input が空なら保存を呼ばず空配列を返す', async () => {
    const repo = makeRepo([]);
    const usecase = new RegisterShopUseCase(
      repo,
      new SequentialIdGenerator('shop'),
      clock,
    );

    const result = await usecase.execute({ shops: [] });

    expect(result).toEqual([]);
    expect(repo.findAllForTelCheck).not.toHaveBeenCalled();
    expect(repo.saveAll).not.toHaveBeenCalled();
  });

  it('電話番号が既存とかぶるなら例外を投げ、saveAll は呼ばない', async () => {
    const repo = makeRepo([{ tel: '03-1111-1111', deleted: false }]);
    const usecase = new RegisterShopUseCase(
      repo,
      new SequentialIdGenerator('shop'),
      clock,
    );

    await expect(
      usecase.execute({ shops: [{ name: 'A', tel: '03-1111-1111' }] }),
    ).rejects.toThrow(BadRequestException);

    expect(repo.saveAll).not.toHaveBeenCalled();
  });
});
