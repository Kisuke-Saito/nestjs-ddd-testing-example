import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { UsersController } from '../../src/presentation/users.controller';

describe('UsersController（ルーティング順・型変換 / supertest）', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [UsersController],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /users/me は :id より優先され、固定レスポンスを返す', async () => {
    const res = await request(app.getHttpServer()).get('/users/me');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 'me', name: '自分' });
  });

  it('GET /users/123 は id が number に型変換される', async () => {
    const res = await request(app.getHttpServer()).get('/users/123');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 123, type: 'number' });
  });

  it('GET /users/abc は数値変換できず 400', async () => {
    const res = await request(app.getHttpServer()).get('/users/abc');
    expect(res.status).toBe(400);
  });
});
