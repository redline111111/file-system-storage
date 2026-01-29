import {
    Controller,
    Post,
    Get,
    Delete,
    Param,
    UploadedFile,
    UseInterceptors,
    Res,
    UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { FilesService } from './files.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { CurrentUser, JwtUser } from '../auth/current-user.decorator';
import { RoleFileInterceptor } from '../roles/role-file.interceptor';

@Controller('files')
export class FilesController {
    constructor(private readonly filesService: FilesService) { }

    @UseGuards(JwtAuthGuard)
    @Post()
    @UseInterceptors(RoleFileInterceptor)
    upload(
        @CurrentUser() user: JwtUser,
        @UploadedFile() file: Express.Multer.File,
    ) {
        return this.filesService.upload(user.id, file);
    }

    @UseGuards(JwtAuthGuard)
    @Get()
    list(@CurrentUser() user: JwtUser) {
        return this.filesService.list(user.id);
    }

    @UseGuards(JwtAuthGuard)
    @Get(':id')
    async download(
        @CurrentUser() user: JwtUser,
        @Param('id') id: string,
        @Res() res: Response,
    ) {
        const { stream, file } = await this.filesService.getStream(user, id);

        res.setHeader('Content-Type', file.mimeType);
        res.setHeader(
            'Content-Disposition',
            `attachment; filename="${file.originalName}"`,
        );

        stream.pipe(res);
    }

    @UseGuards(JwtAuthGuard)
    @Get(':id/meta')
    metadata(
        @CurrentUser() user: JwtUser,
        @Param('id') id: string,
    ) {
        return this.filesService.getMetadata(user, id);
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    delete(
        @CurrentUser() user: JwtUser,
        @Param('id') id: string,
    ) {
        return this.filesService.delete(user, id);
    }
}
