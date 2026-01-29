import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface JwtUser {
    id: string;
    login: string;
    role: 'USER' | 'VIP' | 'ADMIN';
}

export const CurrentUser = createParamDecorator(
    (_: unknown, ctx: ExecutionContext): JwtUser => {
        const request = ctx.switchToHttp().getRequest();
        return request.user;
    },
);