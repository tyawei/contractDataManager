import { Controller, Post, Body, HttpStatus, HttpCode, } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from 'src/users/dto/create-user.dto';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Post('signIn')
  async signIn(@Body() userDto: Omit<CreateUserDto, 'roles'>) {
    // 这里如果没有return 返回，异常过滤器捕捉不到异常
    return this.authService.signIn(userDto)
  }
  
}
