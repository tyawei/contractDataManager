import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from 'src/users/users.module';
import { JwtModule } from '@nestjs/jwt';
import dotEnv from 'dotenv'
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from 'src/guards/jwtauth/jwt.strategy';

dotEnv.config()

@Module({
  imports: [
    UsersModule,
    // jwt 认证策略（从headers中获取token）注册，具体需定义jwtStrategy（实现 PassportStrategy 类）
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || '',
      signOptions: { expiresIn: '60Sec' }
    })
  ],
  controllers: [AuthController],
  // jwtStrategy 注入，AuthGuard('jwt') 类获取策略而生效
  providers: [AuthService, JwtStrategy],
})
export class AuthModule {}

/**
 * 注意：Auth模块内，PassportStrategy 的构造/初始化会调用 passport.use(...)，把策略实例全局注册；
 * 而Auth模块之外（如本项目JwtAuthGuard定义）AuthGuard('jwt') 在运行时通过 passport 查找该名字的策略并执行。
这里为什么不需要 exports  JwtStrategy：
Nest 的 providers 只要在应用启动时被实例化（模块被导入），策略就已注册到 passport，全局可用；
不需要模块对外导出类供其他模块注入。
 * 
 * 
*/