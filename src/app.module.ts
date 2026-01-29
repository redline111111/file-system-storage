import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { FilesController } from './files/files.controller';
import { FilesService } from './files/files.service';
import { PrismaService } from './prisma/prisma.service';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { RolesGuard } from './roles/roles.guard';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './users/users.module';
import { AppLogger } from './common/logger/logger.service';
import { HttpLoggingInterceptor } from './common/logger/http-logging.interceptor';
import { ScheduleModule } from '@nestjs/schedule';
import { FileCleanupModule } from './files/cleanup/file-cleanup.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ScheduleModule.forRoot(),
    FileCleanupModule,
    UserModule,
    AuthModule
  ],
  controllers: [AppController, FilesController],
  providers: [AppService, FilesService, PrismaService, AppLogger,
    {
      provide: APP_INTERCEPTOR,
      useClass: HttpLoggingInterceptor,
    }, {
      provide: APP_GUARD,
      useClass: RolesGuard,
    }]
})
export class AppModule { }
