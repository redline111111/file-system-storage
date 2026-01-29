import { Module } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { UserController } from './users.controller';
import { PrismaService } from '../prisma/prisma.service';
import { LoggerModule } from '../common/logger/logger.module';

@Module({
    imports: [LoggerModule],
    providers: [UsersService, PrismaService],
    controllers: [UserController],
    exports: [UsersService]
})
export class UserModule { }