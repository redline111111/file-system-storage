import { HttpException, Injectable, LoggerService } from '@nestjs/common';
import { LogContext, LogLevel } from './logger.types';

@Injectable()
export class AppLogger implements LoggerService {
    private format(
        level: LogLevel,
        message: string,
        context?: LogContext,
        trace?: string,
    ) {
        return {
            timestamp: new Date().toISOString(),
            level,
            message,
            context,
            trace,
        };
    }

    info(event: string, context?: LogContext) {
        console.log(this.format('[info]', event, context));
    }

    warn(message: string, context?: LogContext) {
        console.warn(this.format('[warn]', message, context));
    }

    error(message: string, error?: unknown, context?: LogContext) {
        let errorName: string | undefined;
        let errorMessage: unknown;
        let statusCode: number | undefined;
        let trace: string | undefined;

        if (error instanceof HttpException) {
            const response = error.getResponse();

            errorName = error.name;
            statusCode = error.getStatus();

            if (typeof response === 'string') {
                errorMessage = response;
            } else if (typeof response === 'object' && 'message' in response) {
                errorMessage = Array.isArray(response.message)
                    ? response.message.join(', ')
                    : response.message;
            }
        } else if (error instanceof Error) {
            errorName = error.name;
            errorMessage = error.message;

            if (process.env.NODE_ENV !== 'production') {
                trace = error.stack;
            }
        }

        console.error(
            this.format('[error]', message, {
                ...context,
                errorName,
                errorMessage,
                statusCode,
            }, trace),
        );
    }

    debug(message: string, context?: LogContext) {
        if (process.env.NODE_ENV !== 'production') {
            console.debug(this.format('[debug]', message, context));
        }
    }

    log(message: string) {
        this.info(message);
    }
}