import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { Role } from "@prisma/client";
import { LOG_EVENTS } from "../common/constants/log-events";
import { JwtUser } from "../auth/current-user.decorator";
import { AppLogger } from "../common/logger/logger.service";

@Injectable()
export class UsersService {
    constructor(private readonly prisma: PrismaService,
        private readonly logger: AppLogger) { }

    findByLogin(login: string) {
        return this.prisma.user.findUnique({ where: { login } });
    }

    create(login: string, password: string) {
        return this.prisma.user.create({
            data: { login, password },
        });
    }

    async updateRole(user: JwtUser, newRole: Role) {
        try {
            this.logger.debug(LOG_EVENTS.AUTH_SIGN, { user, newRole });
            await this.prisma.user.update({
                where: { id: user.id },
                data: { role: newRole },
            });
            return true
        } catch (error) {
            return false
        }
    }
}