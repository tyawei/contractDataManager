import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Observable } from "rxjs";
import { Roles, ROLES_KEY } from "./role.decorator";
import { Role } from "./role.enum";
import type { Request } from 'express'

// 以下 request.user.roles 需要用户登录后，在拦截器上根据用户名或其他信息，
// 在 request 对象上挂载： request.user.roles = [...]
// 或者使用 Passport 认证库，继承 PassportStrategy ，实现 JwtStrategy 
@Injectable()
export class RoleGuard implements CanActivate {

    constructor(private readonly reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
        // 在 controller 或者请求端点上，通过装饰器为其添加角色，这里可以获取
        // 注意：以下 get getAllAndOverride 方法第一个参数，尽量传字符串key，
        // 先前看这两个方法的接口签名，似乎可以传装饰器对象，但是这样做获取不到@Roles(...)定义的权限字符串

        const requiredRoles = this.reflector.get<Role[]>(ROLES_KEY, context.getClass());
        
        // // 或者
        // const roles = this.reflector.getAllAndOverride<Role[]>(
        //     ROLES_KEY, [context.getClass(), context.getHandler()]
        // )

console.log('required_roles====', requiredRoles)

        if (!requiredRoles || !requiredRoles.length) {
            return true
        }

        const request = context.switchToHttp().getRequest<Partial<Request & {user: any}>>()
        const userRoles = request?.user?.roles || []

console.log('user_roles====', userRoles, request.user)

        const isRoleExist = requiredRoles.some(r => userRoles.includes(r))

        return isRoleExist
    }
}