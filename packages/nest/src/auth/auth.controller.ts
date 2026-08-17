import { Controller, Post, Body, HttpStatus, HttpCode, Res, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import type { Response, Request } from 'express'

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Post('signIn')
  async signIn(@Body() userDto: Omit<CreateUserDto, 'roles'>, @Res({ passthrough: true }) res: Response) {
    // 这里如果没有return 返回，异常过滤器捕捉不到异常
    const result = await  this.authService.signIn(userDto, res)
    return result
  }

  // 前端可以不用传任何参数，service 直接取 cookie 中的 freshtoken 解析出 user 实体
  // passthrough: true 可以在手动处理 res 响应对象(如res.clearCookie，res.cookie(...))的同时，
  // 仍然能将返回值作为响应体返回
  @HttpCode(HttpStatus.OK)
  @Post('freshToken')
  async freshToken(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return await this.authService.freshToken(req, res)
  }

  @HttpCode(HttpStatus.OK)
  @Post('removeFreshToken')  
  async removeFreshToken(@Req() req: Request, @Res({ passthrough: true }) res: Response)  {
    return await this.authService.removeFreshToken(req, res)
  }
  
}
