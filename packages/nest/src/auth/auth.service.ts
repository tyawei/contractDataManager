import { HttpCode, HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { UsersService } from 'src/users/users.service';
import { jwtTokenHandler, passwordHandler } from 'src/utils/util';
import dotEnv from 'dotenv'
import * as bcrypt from 'bcrypt'
import type { Response, Request } from 'express';

dotEnv.config()

// 认证/授权过程：
// admin创建用户时，为用户分配角色权限，保存roles字段在数据库；
// 用户登录后，service 层jwtService 将用户信息生成 token 返给前端
// 全局/controller/端点创建jwtService守卫，jwtService 解析token为payload挂载到request.user
// 创建角色守卫，结合 reflector 反射获取 controller/端点 设置的角色元数据，判断用户角色数据是否包含角色元数据
// 前端headers携带token发起业务请求，jwtService守卫和角色守卫自动判断（抛出错误或return true）

// token 刷新逻辑（access_token返给前端，freshtoken挂载到cookie）：
// 首先用户登录，根据user 信息生成 accessToken/freshToken，挂载到cookie上，返回给前端；
// freshToken bcrypt加密存入数据库；
// 实现 freshToken 刷新token端点：根据cookie上的freshToken解析出用户信息，判断存在性，再重新生成freshToken
// 更新 cookie 上的以及更新数据库

interface PartialUser {
  id: number;
  account: string;
  roles: string;
}

@Injectable()
export class AuthService {

  private readonly FRESH_TOKEN = 'fresh_token'
  
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService
  ) {}

  // 这里本地测试，password 目前是明文，实际需要通过 crypt.js前端加密传输，后端解密，然后加盐加密保存
  async signIn(
    {account, password}: Omit<CreateUserDto, 'roles'>,
    res: Response
  ): Promise<{access_token: string}> {
    if (!account || !password) {
      throw new HttpException('the account or password is empty', HttpStatus.BAD_REQUEST)
    }

    const user = await this.usersService.findOneByDto({account})
    if (!user) throw new HttpException('the account is not found', HttpStatus.UNAUTHORIZED)
    // 注意：这里 password 传明文即可（生产中是从前端解密而来），不能将其用 bcrypt 加密再比较
    const compareRes = await passwordHandler.comparePwd(password, user.password)
    if (!compareRes) throw new HttpException('the password is incorrect', HttpStatus.UNAUTHORIZED)

    // 数据库中保存roles=admin
    const payload = { 
      id: user.id, 
      account: user.account,
      roles: user?.roles || '',
    }
    // const access_token = await this.jwtService.signAsync(payload, {
    //   secret: process.env.JWT_SECRET || ''
    // })

    return await this.setFreshTokenCookieAndUpdate(payload, res)
  }

  async freshToken(req: Request, res: Response) {
    // const user = await this.usersService.findOne(id)
    // if (!user) throw new HttpException('the user does not exist', HttpStatus.UNAUTHORIZED)

  console.log('req.cookies===', req.cookies)

    const freshtoken = req.cookies[this.FRESH_TOKEN] as string
  console.log('freshtoken===', freshtoken)
    if (!freshtoken) throw new HttpException('freshToken does not exist', HttpStatus.INTERNAL_SERVER_ERROR)

    const payload = await jwtTokenHandler.verifyFreshToken(this.jwtService, freshtoken)
  console.log('payload===', payload)

    if (payload && payload.id) {
      const user = await this.usersService.findOne(payload.id)
      if (!user) throw new HttpException('user information does not exist', HttpStatus.UNAUTHORIZED)

      const result = await this.setFreshTokenCookieAndUpdate({...user}, res)
  console.log('result===', result)
      return result

    } else {
      throw new HttpException('user information is incomplete', HttpStatus.INTERNAL_SERVER_ERROR)
    }
  }

  async removeFreshToken(req: Request, res: Response) {
    console.log('remove_req.cookies===', req.cookies)
    const freshToken = req.cookies[this.FRESH_TOKEN] as string

    if (!freshToken) throw new HttpException('freshToken does not exist', HttpStatus.INTERNAL_SERVER_ERROR)

    const payload = await jwtTokenHandler.verifyFreshToken(this.jwtService, freshToken)

    if (payload && payload.id) {

      res.clearCookie(this.FRESH_TOKEN)

      return await this.usersService.updateFreshTokenHash({id: payload.id, freshtokenhash: ''})

    } else {
      throw new HttpException('user information is incomplete', HttpStatus.INTERNAL_SERVER_ERROR)
    }
  }

  async setFreshTokenCookieAndUpdate(user: PartialUser, res: Response): Promise<{access_token: string}> {
    const genRes = await this.generateTokens(user)
    if (!genRes) throw new HttpException('server internal error', HttpStatus.INTERNAL_SERVER_ERROR)
  console.log('genRes===', genRes)  
    // 通常 access_token 短期存在，而 freshtoken 长期
    const { freshtoken, access_token } = genRes

    let salts = process.env.BCRYPT_SALTS as any
    salts = isNaN(Number(salts)) ? 12 : Number(salts)

    const freshtokenhash = await bcrypt.hash(freshtoken, salts)
  console.log('freshtokenhash===', freshtokenhash, user)
    await this.usersService.updateFreshTokenHash({ ...user, freshtokenhash })

    res.cookie(this.FRESH_TOKEN, freshtoken, {
      httpOnly: true, // 前端 js 脚本无法获取
      secure: process.env.NODE_ENV === 'production', // 生产中用 https
      maxAge: 7 * 24 * 3600 * 1000,  // 过期时间 ms
      sameSite: 'strict',  // 防止 csrf 攻击，
      path: '/'  // 刷新接口可获取cookie。
      // 注意：这里如果指定url过于具体，除此之外其他端点无法修改/删除cookie
    })

    return { access_token }
  }

  async generateTokens(user: PartialUser): Promise<{access_token: string, freshtoken: string} | null> {
    const { id, account, roles } = user
    if (!id || !account) return null

    const access_token = await jwtTokenHandler.getAccessToken(
      this.jwtService, 
      {id, account, roles}
    )
    // freshtoken 尽量减少载荷大小，只传 id
    const freshtoken = await jwtTokenHandler.getFreshToken(this.jwtService, id)
    
    return {access_token, freshtoken}
  }

}
