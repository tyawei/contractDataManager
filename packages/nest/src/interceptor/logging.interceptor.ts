import { CallHandler, ExecutionContext, Logger, Injectable, NestInterceptor } from "@nestjs/common";
import { Observable, catchError, map, tap, throwError } from "rxjs";
import type {Response, Request} from 'express'

@Injectable()
export class LoggingInterceptor implements NestInterceptor {

    private readonly logger = new Logger(LoggingInterceptor.name)

    intercept(context: ExecutionContext, next: CallHandler<any>): Observable<any> | Promise<Observable<any>> {
        const request = context.switchToHttp().getRequest<Request>()
        const response = context.switchToHttp().getResponse<Response>()

        const userAgent = request.headers["user-agent"]

        // rxjs map 将响应对象赋给新创建对象的 data 属性，然后将新对象返回给客户端
        // tap 在正常/异常响应终止后添加逻辑，比如写日志
        return next.handle().pipe(
            map(data => ({
                code: response.statusCode,
                data,
                message: 'success'
            })),
            tap(data => {
                this.logger.log(`\n${request.url}---------`+JSON.stringify({
                    userAgent,
                    request: {
                        method: request.method,
                        url: request.url,
                        originUrl: request.originalUrl,
                        body: request.body,
                        params: request.params,
                        query: request.query
                    },
                    response: {
                        ...data, // code data message
                        // statusCode: response.statusCode
                    }
                }))
            }),
            catchError(err => {
                this.logger.error("ERROR==="+JSON.stringify(err))
                return throwError(() => err);
            })
        )
    }
}