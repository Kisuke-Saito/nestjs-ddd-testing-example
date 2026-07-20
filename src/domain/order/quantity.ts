import { BadRequestException } from '@nestjs/common';

export class Quantity {
  private static readonly MIN = 0;
  private static readonly MAX = 9999;

  constructor(private readonly value: number) {
    if (!Number.isInteger(value)) {
      throw new BadRequestException('数量は整数で入力してください。');
    }
    if (value < Quantity.MIN) {
      throw new BadRequestException(`数量は${Quantity.MIN}以上で入力してください。`);
    }
    if (value > Quantity.MAX) {
      throw new BadRequestException(`数量は${Quantity.MAX}以下で入力してください。`);
    }
  }

  toNumber(): number {
    return this.value;
  }
}
