import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Observable } from "rxjs";
import type { Request } from 'express'
import { AuthGuard } from "@nestjs/passport";

// 先定义 jwt对应的认证策略（jwt.strategy.ts)，validate 方法返回挂载到 user 属性上的对象
// 注入到认证模块注册(PassportModule.register)的那个module的providers；
// 使得 AuthGuard('jwt') 守卫成为一个使用 jwt策略的认证守卫
// 然后定义一个 JwtAuthGuard 继承这个jwt策略的守卫，
// 最后 @UseGuard(JwtAuthGuard) 
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

// // JwtStrategy 的原理细节
// // 根据 headers 的 authorization 字段获取 token
// // 解析 token 得到 payload，验证 roles 字段
// @Injectable()
// export class JwtAuthGuard implements CanActivate {

//     constructor(private readonly jwtService: JwtService) {}

//     async canActivate(context: ExecutionContext): Promise<boolean> {
//         const request = context.switchToHttp().getRequest<Request>()
//         const [bearerStr, token] = (request.headers.authorization || '').split(' ')
//         if (bearerStr === 'Bearer' && token) {
//             try {
//                 const payload = await this.jwtService.verify(token, {
//                     secret: process.env.JWT_SECRET
//                 })

//                 console.log('JwtAuthGuard===', payload)
//                 // 挂载 user 属性，其中含有 user.roles 
//                 request['user'] = payload

//             } catch(e) {
//                 throw new UnauthorizedException()
//             }
//             return true
//         } else {
//             throw new UnauthorizedException()
//         }
//     }

// }