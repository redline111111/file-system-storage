import { Injectable } from "@nestjs/common";
import { createHash } from "crypto";
import { join } from "path";
import { promises } from 'fs';

@Injectable()
export class LocalStorageService {
    private readonly root = join(process.cwd(), 'uploads');

    async moveFromTmp(tmpPath: string, fileId: string) {
        const hash = createHash('md5').update(fileId).digest('hex');
        const dir = join(this.root, hash.slice(0, 2), hash.slice(2, 4));

        await promises.mkdir(dir, { recursive: true });

        const finalPath = join(dir, fileId);
        await promises.rename(tmpPath, finalPath);

        return finalPath;
    }

    async delete(path: string) {
        await promises.unlink(path).catch(() => { });
    }
}
