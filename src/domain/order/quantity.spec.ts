import { BadRequestException } from '@nestjs/common';
import { Quantity } from './quantity';

describe('Quantity（値オブジェクト / 境界値）', () => {
  describe('有効な値', () => {
    it.each([
      [0], // 下限
      [1],
      [9998],
      [9999], // 上限
    ])('%i は生成できて toNumber() で取り出せる', (value) => {
      expect(new Quantity(value).toNumber()).toBe(value);
    });
  });

  describe('無効な値', () => {
    it.each([
      [-1, '数量は0以上で入力してください。'], // 下限未満
      [10000, '数量は9999以下で入力してください。'], // 上限超過
      [1.5, '数量は整数で入力してください。'], // 非整数
      [NaN, '数量は整数で入力してください。'], // NaN
    ])('%p は BadRequestException を投げる', (value, message) => {
      expect(() => new Quantity(value as number)).toThrow(BadRequestException);
      expect(() => new Quantity(value as number)).toThrow(message as string);
    });
  });
});
