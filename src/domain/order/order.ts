import { BadRequestException } from '@nestjs/common';
import { IDGenerator } from '../shared/id-generator';
import { Clock } from '../shared/clock';
import { Quantity } from './quantity';

interface OrderLineInput {
  productId: string;
  quantity: number;
}

export class Order {
  private constructor(
    readonly id: string,
    readonly createdAt: Date,
    readonly lines: { productId: string; quantity: Quantity }[],
  ) {}

  static create(
    input: { lines: OrderLineInput[] },
    idGen: IDGenerator,
    clock: Clock,
  ): Order {
    if (input.lines.length === 0) {
      throw new BadRequestException('注文には最低1件の明細が必要です。');
    }
    const lines = input.lines.map((l) => ({
      productId: l.productId,
      quantity: new Quantity(l.quantity),
    }));
    return new Order(idGen.generate(), clock.now(), lines);
  }
}
