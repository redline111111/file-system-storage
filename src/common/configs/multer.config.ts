import { diskStorage } from 'multer';
import { randomUUID, } from 'crypto';
import { mkdirSync } from 'fs';
import { join } from 'path';

const TMP_DIR = join(process.cwd(), 'uploads', 'tmp');
mkdirSync(TMP_DIR, { recursive: true });

export const multerConfig = {
    storage: diskStorage({
        destination: TMP_DIR,
        filename: (_req, _file, cb) => {
            cb(null, `upload-${randomUUID()}`);
        },
    }),
};
