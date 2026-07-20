# nestjs-ddd-testing-example

NestJS + DDD（クリーンアーキテクチャ）で、**レイヤー別にテストをどう書くか**のサンプル。
記事のテスト戦略を「読んで、動かせる」形にしたもの。

## レイヤーとテストの対応

| レイヤー | 対象 | テスト方針 | ファイル |
| --- | --- | --- | --- |
| ドメイン（値オブジェクト） | `Quantity` | 境界値を単体で厚く（`it.each`） | `test/domain/order/quantity.spec.ts` |
| ドメイン（集約） | `Order` | ID・時刻を Fixed で注入して決定的に | `test/domain/order/order.spec.ts` |
| ドメイン（ドメインサービス） | `validateShopTels` | 重複チェックの4パターン | `test/domain/shop/shop-tel-validator.spec.ts` |
| アプリケーション | `RegisterShopUseCase` | リポジトリをモックして分岐を検証 | `test/application/register-shop.usecase.spec.ts` |
| インフラ（リポジトリ） | `PrismaShopRepository` | Testcontainers で実 DB の制約を検証 | `test/infra/shop.repository.int-spec.ts` |
| プレゼンテーション | `UsersController` | 型変換・ルーティング順を結合寄りで確認（supertest） | `test/presentation/users.controller.spec.ts` |

※ フロントのテストと E2E は対象外。

## ポイント

- **変動する値（ID・時刻）は DI する**：`IDGenerator` / `Clock` をインターフェースにし、テストでは `FixedIdGenerator` / `FixedClock` を渡すことで、生成結果を完全に決定的にできる。
- **リポジトリはインターフェース経由**：アプリケーション層は `ShopRepository`（ポート）にだけ依存。ポートはドメイン層（`src/domain/shop/shop-repository.ts`）に置く。単体テストは `jest.fn()` のモック、統合テストは Prisma 実装。
- **DB の制約は実 DB で確かめる**：「アクティブな店舗の間だけ電話番号を一意にする」は Prisma スキーマだけでは表現できないため、部分ユニークインデックスを raw SQL で張り、Testcontainers で検証する。

## 構成

```
src/
├─ domain/                      # ドメイン層（純粋・副作用なし）
│  ├─ shared/                   # IDGenerator / Clock（Fixed実装つき）
│  ├─ order/                    # Quantity（値オブジェクト）, Order（集約）
│  └─ shop/                     # Shop, ShopRepository(port), shop-tel-validator
├─ application/                 # RegisterShopUseCase（リポジトリはインターフェース経由）
├─ infra/                       # PrismaService, PrismaShopRepository
└─ presentation/                # UsersController（ルーティング確認用）

test/                           # テストは src と同じ構成でここに集約
├─ domain/
├─ application/
├─ infra/
└─ presentation/
```

## 実行

```bash
npm ci
npm run prisma:generate   # Prisma Client を生成（postinstall で自動実行してもよい）

npm run test:unit         # 単体（Docker 不要）
npm run test:int          # 結合（要 Docker：Testcontainers が実 PostgreSQL を立てる）
npm test                  # 全部
```

- 単体テストは `*.spec.ts`、結合テストは `*.int-spec.ts` で分けているので、CI で実行を分離しやすい。
- アプリを実際に起動する場合のみ `.env` に `DATABASE_URL` を設定する（`.env.example` 相当は README のこの記述を参照）。結合テストは Testcontainers が接続 URL を注入するので `.env` は不要。

```
# .env（アプリ起動時のみ。テストには不要。コミットしないこと）
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/app?schema=public"
```

## ライセンス

MIT
