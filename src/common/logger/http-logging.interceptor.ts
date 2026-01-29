import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { AppLogger } from './logger.service';
import { LOG_EVENTS } from '../constants/log-events';

@Injectable()
export class HttpLoggingInterceptor implements NestInterceptor {
    constructor(private readonly logger: AppLogger) { }

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const req = context.switchToHttp().getRequest();
        const { method, url } = req;
        const userId = req.user?.id;

        const start = Date.now();

        return next.handle().pipe(
            tap({
                next: () => {
                    this.logger.info(LOG_EVENTS.HTTP_REQUEST, {
                        method,
                        url,
                        userId,
                        durationMs: Date.now() - start,
                    });
                },
                error: (error) => {
                    this.logger.error(
                        LOG_EVENTS.HTTP_REQUEST_FAILED,
                        error,
                        {
                            method,
                            url,
                            userId,
                            durationMs: Date.now() - start,
                        },
                    );
                },
            }),
        );
    }
}
