import { BadRequestException } from '@nestjs/common';
import { Quantity } from '../../../src/domain/order/quantity';

describe('Quantity（値オブジェクト / 境界値）', () => {
  describe('有効な値', () => {
    it.each([[0], [1], [9998], [9999]])(
      '%i は生成できて toNumber() で取り出せる',
      (value) => {
        expect(new Quantity(value).toNumber()).toBe(value);
      },
    );
  });

  describe('無効な値', () => {
    it.each([
      [-1, '数量は0以上で入力してください。'],
      [10000, '数量は9999以下で入力してください。'],
      [1.5, '数量は整数で入力してください。'],
      [NaN, '数量は整数で入力してください。'],
    ])('%p は BadRequestException を投げる', (value, message) => {
      expect(() => new Quantity(value as number)).toThrow(BadRequestException);
      expect(() => new Quantity(value as number)).toThrow(message as string);
    });
  });
});
