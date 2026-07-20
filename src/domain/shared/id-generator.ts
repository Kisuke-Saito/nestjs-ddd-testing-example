export interface IDGenerator {
  generate(): string;
}

/**
 * テストで ID を固定するための実装。
 * 本番用の UUID 実装などは infra 層に置く想定。
 */
export class FixedIdGenerator implements IDGenerator {
  constructor(private readonly fixed: string) {}
  generate(): string {
    return this.fixed;
  }
}

/**
 * 呼ぶたびに連番の ID を返すテスト用実装。
 * 複数エンティティを一度に生成するケースで ID 衝突を避けたいときに使う。
 */
export class SequentialIdGenerator implements IDGenerator {
  private counter = 0;
  constructor(private readonly prefix = 'id') {}
  generate(): string {
    this.counter += 1;
    return `${this.prefix}-${this.counter}`;
  }
}
