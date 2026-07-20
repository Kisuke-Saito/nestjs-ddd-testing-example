import { BadRequestException } from '@nestjs/common';
import { validateShopTels } from '../../../src/domain/shop/shop-tel-validator';

describe('validateShopTels（電話番号の重複チェック）', () => {
  it('パターン1: 重複なし → 通る', () => {
    expect(() =>
      validateShopTels(
        [
          { name: 'A', tel: '03-1111-1111' },
          { name: 'B', tel: '03-2222-2222' },
        ],
        [{ tel: '03-9999-9999', deleted: false }],
      ),
    ).not.toThrow();
  });

  it('パターン2: input内で重複 → 例外', () => {
    expect(() =>
      validateShopTels(
        [
          { name: 'A', tel: '03-1111-1111' },
          { name: 'B', tel: '03-1111-1111' },
        ],
        [],
      ),
    ).toThrow(BadRequestException);
  });

  it('パターン3: 既存のアクティブ店舗と重複 → 例外', () => {
    expect(() =>
      validateShopTels(
        [{ name: 'A', tel: '03-1111-1111' }],
        [{ tel: '03-1111-1111', deleted: false }],
      ),
    ).toThrow('電話番号が重複しています。');
  });

  it('パターン4: 既存だが削除済みの店舗となら重複OK → 通る', () => {
    expect(() =>
      validateShopTels(
        [{ name: 'A', tel: '03-1111-1111' }],
        [{ tel: '03-1111-1111', deleted: true }],
      ),
    ).not.toThrow();
  });
});
