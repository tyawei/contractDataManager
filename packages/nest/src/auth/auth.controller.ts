import { Controller, Post, Body, HttpStatus, HttpCode, Res, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import type { Response, Request } from 'express'

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Post('signIn')
  async signIn(@Body() userDto: Omit<CreateUserDto, 'roles'>, @Res() res: Response) {
    // 这里如果没有return 返回，异常过滤器捕捉不到异常
    return this.authService.signIn(userDto, res)
  }

  // 前端可以不用传任何参数，service 直接取 cookie 中的 freshtoken
  @HttpCode(HttpStatus.OK)
  @Post('freshToken')
  async freshToken(@Req() req: Request, @Res() res: Response) {
    this.authService.freshToken(req, res)
  }
  
}
