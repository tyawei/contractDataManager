import { Injectable } from "@nestjs/common";
import { PassportStrategy, } from "@nestjs/passport";
import { Strategy, ExtractJwt } from 'passport-jwt'
import dotEnv from 'dotEnv'

dotEnv.config()

// Jwt 策略定义，validate 方法返回挂载到 user 属性上的对象
// 注入到认证模块注册(PassportModule.register)的那个module的providers；
// 使得 AuthGuard('jwt') 守卫成为一个使用 jwt策略的认证守卫
// 然后定义一个 JwtAuthGuard 继承这个jwt策略的守卫，
// 最后 @UseGuard(JwtAuthGuard) 
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor() {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: process.env.JWT_SECRET
        })
    }

    async validate(payload: any) {
        console.log('jwtStrategy_payload===', payload)
        return payload
    }
}