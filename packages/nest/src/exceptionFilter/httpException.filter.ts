import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from "@nestjs/common";
import type {Response, Request} from 'express'

// 过滤 httpException 类型异常，如果不传就是捕获所有异常
// 过滤异常使用 @Catch，不要和管道、拦截功能混淆（这两者 @Injectable() 注入）
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
    catch(exception: HttpException, host: ArgumentsHost) {
        const ctx = host.switchToHttp()
        const request = ctx.getRequest<Request>()
        const response = ctx.getResponse<Response>()
        const status = exception.getStatus()
        const headers = request.headers
        delete headers.authorization

        response.status(status).json({
            statusCode: status,
            message: exception.message,
            details: JSON.stringify(exception.getResponse()),
            path: request.url,
            headers: JSON.stringify(headers)
        })

    }
}