import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { join } from 'path';
import * as fs from 'fs/promises';
import { PrismaService } from '../../prisma/prisma.service';
import { AppLogger } from '../../common/logger/logger.service';
import { LOG_EVENTS } from '../../common/constants/log-events';
import { FileStatus } from '@prisma/client';
const TMP_DIR = join(process.cwd(), 'uploads', 'tmp');

const TMP_TTL_MS = 15 * 60 * 1000;      // 15 минут
const FAILED_TTL_MS = 60 * 60 * 1000;   // 1 час

@Injectable()
export class FileCleanupService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly logger: AppLogger,
    ) { }

    @Cron(CronExpression.EVERY_10_MINUTES)
    async cleanup() {
        await this.cleanupTmp();
        await this.cleanupFailed();
    }

    private async cleanupTmp() {
        let files: string[];

        try {
            files = await fs.readdir(TMP_DIR);
        } catch {
            return;
        }

        const now = Date.now();

        for (const file of files) {
            const fullPath = join(TMP_DIR, file);

            try {
                const stat = await fs.stat(fullPath);
                if (now - stat.mtimeMs < TMP_TTL_MS) continue;

                await fs.unlink(fullPath);

                this.logger.warn(LOG_EVENTS.FILE_TMP_CLEANED, {
                    path: fullPath,
                });
            } catch (err) {
                this.logger.error(
                    LOG_EVENTS.FILE_TMP_CLEAN_FAILED,
                    err,
                    { path: fullPath },
                );
            }
        }
    }

    private async cleanupFailed() {
        const threshold = new Date(Date.now() - FAILED_TTL_MS);

        const failedFiles = await this.prisma.file.findMany({
            where: {
                status: FileStatus.FAILED,
                createdAt: { lt: threshold },
            },
        });

        for (const file of failedFiles) {
            try {
                if (file.path) {
                    await fs.unlink(file.path).catch(() => { });
                }

                await this.prisma.file.delete({
                    where: { id: file.id },
                });

                this.logger.warn(LOG_EVENTS.FILE_FAILED_CLEANED, {
                    fileId: file.id,
                    userId: file.userId,
                });
            } catch (err) {
                this.logger.error(
                    LOG_EVENTS.FILE_FAILED_CLEAN_FAILED,
                    err,
                    { fileId: file.id },
                );
            }
        }
    }
}
