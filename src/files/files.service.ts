import {
    Injectable,
    ForbiddenException,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { createReadStream, promises as fs } from 'fs';
import { JwtUser } from '../auth/current-user.decorator';
import { LocalStorageService } from './storage/local.storage.service';
import { FileStatus } from '@prisma/client';

@Injectable()
export class FilesService {
    constructor(private readonly prisma: PrismaService, private readonly storage: LocalStorageService) { }

    async upload(userId: string, file: Express.Multer.File) {
        let record: { id: string } | null = null;

        try {
            record = await this.prisma.file.create({
                data: {
                    userId,
                    originalName: file.originalname,
                    mimeType: file.mimetype,
                    size: file.size,
                    path: '',
                    status: FileStatus.UPLOADING,
                },
                select: { id: true },
            });

            const finalPath = await this.storage.moveFromTmp(
                file.path,
                record.id,
            );

            return await this.prisma.file.update({
                where: { id: record.id },
                data: {
                    path: finalPath,
                    status: FileStatus.READY,
                },
            });
        } catch (err) {
            if (file?.path) {
                await this.storage.delete(file.path);
            }

            if (record) {
                await this.prisma.file.update({
                    where: { id: record.id },
                    data: { status: FileStatus.FAILED },
                }).catch(() => { });
            }

            throw err;
        }
    }
    async list(userId: string) {
        return this.prisma.file.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }

    async getMetadata(requester: JwtUser, fileId: string) {
        const file = await this.prisma.file.findUnique({ where: { id: fileId } });
        if (!file) throw new NotFoundException();

        if (file.userId !== requester.id && requester.role !== 'ADMIN') {
            throw new ForbiddenException();
        }

        return file;
    }

    async getStream(requester: JwtUser, fileId: string) {
        const file = await this.getMetadata(requester, fileId);

        return {
            file,
            stream: createReadStream(file.path),
        };
    }

    async delete(requester: JwtUser, fileId: string) {
        const file = await this.getMetadata(requester, fileId);

        await fs.unlink(file.path);
        await this.prisma.file.delete({ where: { id: fileId } });

        return { deleted: true };
    }
}
