import { BadRequestException } from '@nestjs/common';
import { FixedClock } from '../shared/clock';
import { FixedIdGenerator } from '../shared/id-generator';
import { Order } from './order';

describe('Order（集約 / 生成時の不変条件）', () => {
  // ID と時刻を Fixed で注入することで、生成結果を完全に決定的にする。
  const idGen = new FixedIdGenerator('order-1');
  const clock = new FixedClock('2026-01-01T00:00:00.000Z');

  it('明細ありで生成でき、ID・時刻・数量が期待通り', () => {
    const order = Order.create(
      { lines: [{ productId: 'p-1', quantity: 3 }] },
      idGen,
      clock,
    );

    expect(order.id).toBe('order-1');
    expect(order.createdAt).toEqual(new Date('2026-01-01T00:00:00.000Z'));
    expect(order.lines).toHaveLength(1);
    expect(order.lines[0].productId).toBe('p-1');
    expect(order.lines[0].quantity.toNumber()).toBe(3);
  });

  it('明細が空だと BadRequestException', () => {
    expect(() => Order.create({ lines: [] }, idGen, clock)).toThrow(
      BadRequestException,
    );
    expect(() => Order.create({ lines: [] }, idGen, clock)).toThrow(
      '注文には最低1件の明細が必要です。',
    );
  });

  it('明細の数量が不正なら Quantity 側の検証で弾かれる', () => {
    expect(() =>
      Order.create(
        { lines: [{ productId: 'p-1', quantity: -1 }] },
        idGen,
        clock,
      ),
    ).toThrow(BadRequestException);
  });
});
