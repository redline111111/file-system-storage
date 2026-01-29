import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Observable } from 'rxjs';
import { JwtUser } from '../auth/current-user.decorator';
import { multerConfig } from '../common/configs/multer.config';

@Injectable()
export class RoleFileInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const req = context.switchToHttp().getRequest();
        const role = (req.user as JwtUser).role;

        const maxSize = FILE_LIMITS[role];

        const InterceptorClass = FileInterceptor('file', {
            ...multerConfig,
            limits: { fileSize: maxSize },
        });

        const interceptor = new (InterceptorClass as any)();
        return interceptor.intercept(context, next);
    }
}