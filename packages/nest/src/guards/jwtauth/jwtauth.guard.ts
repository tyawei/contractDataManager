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

/**
 * 注意：在Auth模块内，PassportStrategy 的构造/初始化会调用 passport.use(...)，把策略实例全局注册；
 * 而Auth模块之外（如JwtAuthGuard定义）AuthGuard('jwt') 在运行时通过 passport 查找该名字的策略并执行。
这里为什么不需要 exports  JwtStrategy：
Nest 的 providers 只要在应用启动时被实例化（模块被导入），策略就已注册到 passport，全局可用；
不需要模块对外导出类供其他模块注入。
 * 
 * 
*/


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