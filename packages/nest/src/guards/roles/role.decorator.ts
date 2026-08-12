import { SetMetadata } from "@nestjs/common"
import { Role } from "./role.enum"

export const ROLES_KEY = "roles"
// 使用 @Roles('admin')
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles)