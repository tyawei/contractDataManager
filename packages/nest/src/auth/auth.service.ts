import { HttpCode, HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { UsersService } from 'src/users/users.service';
import { passwordHandler } from 'src/utils/util';

// 登录认证、守卫/角色授权、密码加密bcrypt 相关操作
// 配置服务 configModule

// 认证/授权过程：
// admin创建用户时，为用户分配角色权限，保存roles字段在数据库；
// 用户登录后，service 层jwtService 将用户信息生成 token 返给前端
// 全局/controller/端点创建jwtService守卫，jwtService 解析token为payload挂载到request.user
// 创建角色守卫，结合 reflector 反射获取 controller/端点 设置的角色元数据，判断用户角色数据是否包含角色元数据
// 前端headers携带token发起业务请求，jwtService守卫和角色守卫自动判断（抛出错误或return true）

@Injectable()
export class AuthService {
  
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService
  ) {}

  // 这里本地测试，password 目前是明文，实际需要通过 crypt.js前端加密传输，后端解密，然后加盐加密保存
  async signIn({account, password}: Omit<CreateUserDto, 'roles'>): Promise<{access_token: string}> {
    if (!account || !password) {
      throw new HttpException('the account or password is empty', HttpStatus.BAD_REQUEST)
    }

    const user = await this.usersService.findOneByDto({account})
    if (!user) throw new HttpException('the account is not found', HttpStatus.UNAUTHORIZED)
    // 注意：这里 password 传明文即可（生产中是从前端解密而来），不能将其用 bcrypt 加密再比较
    const compareRes = await passwordHandler.comparePwd(password, user.password)
    if (!compareRes) throw new HttpException('the password is incorrect', HttpStatus.UNAUTHORIZED)

    // 数据库中保存roles=admin
    const roles = user?.roles ? user.roles.split(',') : []
    const payload = { 
      userId: user.id, 
      account: user.account,
      roles,
    }

    const access_token = await this.jwtService.signAsync(payload)
console.log('access_token====', access_token)
    return { access_token }
  }

}
