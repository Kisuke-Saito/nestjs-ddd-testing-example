import { execSync } from 'node:child_process';
import { PrismaClient } from '@prisma/client';
import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { FixedClock } from '../../src/domain/shared/clock';
import { SequentialIdGenerator } from '../../src/domain/shared/id-generator';
import { Shop } from '../../src/domain/shop/shop';
import { PrismaShopRepository } from '../../src/infra/shop.repository';

describe('PrismaShopRepository（統合 / Testcontainers 実DB）', () => {
  jest.setTimeout(120_000);

  let container: StartedPostgreSqlContainer;
  let prisma: PrismaClient;
  let repo: PrismaShopRepository;

  const idGen = new SequentialIdGenerator('shop');
  const clock = new FixedClock('2026-01-01T00:00:00.000Z');

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:16-alpine').start();
    const url = container.getConnectionUri();

    execSync('npx prisma db push --skip-generate', {
      env: { ...process.env, DATABASE_URL: url },
      stdio: 'inherit',
    });

    prisma = new PrismaClient({ datasources: { db: { url } } });
    await prisma.$connect();

    await prisma.$executeRawUnsafe(
      'CREATE UNIQUE INDEX shops_tel_active_key ON shops (tel) WHERE deleted = false;',
    );

    repo = new PrismaShopRepository(prisma);
  });

  afterEach(async () => {
    await prisma.shop.deleteMany();
  });

  afterAll(async () => {
    await prisma?.$disconnect();
    await container?.stop();
  });

  it('saveAll で保存され、findAllForTelCheck で読み戻せる（往復）', async () => {
    const shops = [
      Shop.create({ name: 'A', tel: '03-1111-1111' }, idGen, clock),
      Shop.create({ name: 'B', tel: '03-2222-2222' }, idGen, clock),
    ];

    await repo.saveAll(shops);

    const existing = await repo.findAllForTelCheck();
    expect(existing).toHaveLength(2);
    expect(existing.map((s) => s.tel).sort()).toEqual([
      '03-1111-1111',
      '03-2222-2222',
    ]);
    expect(existing.every((s) => s.deleted === false)).toBe(true);
  });

  it('アクティブ店舗どうしで tel が重複すると DB のユニーク制約で失敗する', async () => {
    await repo.saveAll([
      Shop.create({ name: 'A', tel: '03-1111-1111' }, idGen, clock),
    ]);

    await expect(
      repo.saveAll([
        Shop.create({ name: 'B', tel: '03-1111-1111' }, idGen, clock),
      ]),
    ).rejects.toThrow();
  });

  it('削除済み店舗と同じ tel はアクティブ店舗で再利用できる（部分ユニーク）', async () => {
    const deleted = Shop.reconstruct({
      id: 'deleted-1',
      name: 'old',
      tel: '03-3333-3333',
      deleted: true,
      createdAt: new Date('2025-01-01T00:00:00.000Z'),
    });
    await repo.saveAll([deleted]);

    await expect(
      repo.saveAll([
        Shop.create({ name: 'new', tel: '03-3333-3333' }, idGen, clock),
      ]),
    ).resolves.toBeUndefined();

    const active = (await repo.findAllForTelCheck()).filter((s) => !s.deleted);
    expect(active).toHaveLength(1);
  });
});
