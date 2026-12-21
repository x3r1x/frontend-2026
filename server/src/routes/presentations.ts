import type {FastifyInstance, FastifyReply, FastifyRequest as AuthenticatedRequest} from 'fastify';
import {prepare} from '../db.js';
import {authenticate} from '../middleware/auth.js';
import multer from "fastify-multer"

interface UploadRequest extends AuthenticatedRequest {
    file?: {
        filename: string;
    }
}

const upload = multer({
    storage: multer.diskStorage({
        destination: 'uploads/presentations/',
        filename: (_req, file, cb) => {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
            cb(null, `${file.fieldname}-${uniqueSuffix}${file.originalname.replace(/\s+/g, '_')}`);
        },
    }),
    limits: {fileSize: 5 * 1024 * 1024}, // 5MB
    fileFilter: (_req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Только изображения'));
        }
    },
});

const bodyLimit = 32 * 1024 * 1024;

type PresentationContent = { id: string; name: string; data: string; updated_at: string };

export default async function presentationRoutes(app: FastifyInstance): Promise<void> {
    app.post('/upload', {
            preHandler: [async (request) => {
                authenticate(request)
            }, upload.single('file')]
        },
        async (request: UploadRequest, reply: FastifyReply) => {
            if (!request.file) {
                return reply.status(400).send({error: 'Файл не выбран'});
            }

            const url = `/uploads/presentations/${request.file.filename}`;
            return reply.status(200).send({url});
        });

    app.get('/', async (request) => {
        const user = authenticate(request);

        return prepare(
            'SELECT id, name, thumbnail, created_at, updated_at FROM presentations WHERE user_id = ? ORDER BY updated_at DESC'
        ).all(user.id);
    });

    app.get('/:id', async (request, reply) => {
        const user = authenticate(request);
        const {id} = request.params as { id: string };

        const presentation = prepare(
            'SELECT * FROM presentations WHERE id = ? AND user_id = ?'
        ).get(id, user.id);

        if (!presentation) {
            return reply.status(404).send({error: 'Presentation not found'});
        }

        return presentation;
    });

    app.post('/', {bodyLimit}, async (request, reply) => {
        const user = authenticate(request);
        const body = request.body as { name: string; data: string };
        const {name, data} = body ?? {};

        if (typeof name !== 'string' || !name || typeof data !== 'string' || !data) {
            return reply.status(400).send({error: 'Name and data are required'});
        }

        const id = crypto.randomUUID();
        const now = new Date().toISOString();

        prepare(
            'INSERT INTO presentations (id, user_id, name, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
        ).run(id, user.id, name, data, now, now);

        return reply.status(201).send({
            id,
            name,
            data,
            created_at: now,
            updated_at: now,
        });
    });

    app.put('/:id', {bodyLimit}, async (request, reply) => {
        const user = authenticate(request);
        const {id} = request.params as { id: string };
        const {name, data} = (request.body ?? {}) as { name?: string; data?: string };

        if (name === undefined && data === undefined) {
            return reply.status(400).send({error: 'No fields to update'});
        }
        if ((name !== undefined && typeof name !== 'string') ||
            (data !== undefined && typeof data !== 'string')) {
            return reply.status(400).send({error: 'Name and data must be strings'});
        }

        const updated = prepare<PresentationContent>(
            `UPDATE presentations
             SET name = COALESCE(?, name),
                 data = COALESCE(?, data),
                 updated_at = ?
             WHERE id = ?
               AND user_id = ? RETURNING id, name, data, updated_at`
        ).get(name ?? null, data ?? null, new Date().toISOString(), id, user.id);

        if (!updated) {
            return reply.status(404).send({error: 'Presentation not found'});
        }

        return updated;
    });

    app.delete('/:id', async (request, reply) => {
        const user = authenticate(request);
        const {id} = request.params as { id: string };

        const result = prepare(
            'DELETE FROM presentations WHERE id = ? AND user_id = ?'
        ).run(id, user.id);

        if (result.changes === 0) {
            return reply.status(404).send({error: 'Presentation not found'});
        }

        return reply.status(204).send();
    });
}
