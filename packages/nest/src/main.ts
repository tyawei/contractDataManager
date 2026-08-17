import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './exceptionFilter/httpException.filter';
import { LoggingInterceptor } from './interceptor/logging.interceptor';
import dotEnv from 'dotenv'

dotEnv.config()

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser(process.env.COOKIE_SECRET || ''))
  // 如果使用 @UseFilters 在控制器类或者某个请求端点上，传入的变量更推荐类而非实例：
  // @UseFilters(HttpExcetionFilter)，这会降低内存消耗 ，因为 Nest 可以在整个模块中轻松复用相同类的实例
  app.useGlobalFilters(new HttpExceptionFilter())
  app.useGlobalInterceptors(new LoggingInterceptor())
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
