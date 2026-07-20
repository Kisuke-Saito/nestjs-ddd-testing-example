import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';

/**
 * ルーティング順と型変換を結合寄りで確認するためのサンプルコントローラ。
 *
 *  - 固定パス `/users/me` は `/users/:id` より前に定義しておかないと
 *    `:id` に食われる（"me" が id 扱いされてしまう）。
 *  - `:id` は ParseIntPipe で number に変換され、数値でなければ 400 になる。
 */
@Controller('users')
export class UsersController {
  @Get('me')
  getMe(): { id: string; name: string } {
    return { id: 'me', name: '自分' };
  }

  @Get(':id')
  getOne(@Param('id', ParseIntPipe) id: number): {
    id: number;
    type: string;
  } {
    // type: 'number' を返すことで、文字列ではなく数値に変換されたことを検証できる。
    return { id, type: typeof id };
  }
}
