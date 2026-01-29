import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { UsersService } from "../users/users.service";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from 'bcrypt'
import { Role } from "@prisma/client";
import { AppLogger } from "../common/logger/logger.service";
import { LOG_EVENTS } from "../common/constants/log-events";

@Injectable()
export class AuthService {
    constructor(
        private readonly users: UsersService,
        private readonly jwt: JwtService,
        private readonly logger: AppLogger,
    ) { }

    async register(login: string, password: string) {
        const existing = await this.users.findByLogin(login);
        if (existing) {
            throw new BadRequestException('User already exists');
        }

        const hash = await bcrypt.hash(password, 3);
        const user = await this.users.create(login, hash);

        return this.sign(user);
    }

    async login(login: string, password: string) {
        const user = await this.users.findByLogin(login);
        if (!user) {
            throw new UnauthorizedException();
        }

        const ok = await bcrypt.compare(password, user.password);
        if (!ok) {
            throw new UnauthorizedException();
        }

        return this.sign(user);
    }

    private sign(user: { id: string; login: string; role: Role }) {
        this.logger.debug(LOG_EVENTS.AUTH_SIGN, user);

        return {
            accessToken: this.jwt.sign({
                sub: user.id,
                login: user.login,
                role: user.role,
            }),
        };
    }
}