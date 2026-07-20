export interface IDGenerator {
  generate(): string;
}

export class FixedIdGenerator implements IDGenerator {
  constructor(private readonly fixed: string) {}
  generate(): string {
    return this.fixed;
  }
}

export class SequentialIdGenerator implements IDGenerator {
  private counter = 0;
  constructor(private readonly prefix = 'id') {}
  generate(): string {
    this.counter += 1;
    return `${this.prefix}-${this.counter}`;
  }
}
