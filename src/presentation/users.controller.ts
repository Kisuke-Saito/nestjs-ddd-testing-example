import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';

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
    return { id, type: typeof id };
  }
}
