import type {FastifyInstance} from 'fastify';
import {prepare} from '../db.js';
import {authenticate} from '../middleware/auth.js';

type PresentationContent = { id: string; name: string; data: string; updated_at: string };

export default async function presentationRoutes(app: FastifyInstance): Promise<void> {
    // --- Список презентаций ---
    app.get('/', async (request) => {
        const user = authenticate(request);

        return prepare(
            'SELECT id, name, thumbnail, created_at, updated_at FROM presentations WHERE user_id = ? ORDER BY updated_at DESC'
        ).all(user.id);
    });

    // --- Одна презентация ---
    app.get('/:id', async (request, reply) => {
        const user = authenticate(request);
        const { id } = request.params as { id: string };

        const presentation = prepare(
            'SELECT * FROM presentations WHERE id = ? AND user_id = ?'
        ).get(id, user.id);

        if (!presentation) {
            return reply.status(404).send({ error: 'Presentation not found' });
        }

        return presentation;
    });

    // --- Создание презентации ---
    app.post('/', async (request, reply) => {
        const user = authenticate(request);
        const body = request.body as { name: string; data: string };
        const { name, data } = body ?? {};

        if (typeof name !== 'string' || !name || typeof data !== 'string' || !data) {
            return reply.status(400).send({ error: 'Name and data are required' });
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

    // --- Обновление презентации ---
    app.put('/:id', async (request, reply) => {
        const user = authenticate(request);
        const { id } = request.params as { id: string };
        const { name, data } = (request.body ?? {}) as { name?: string; data?: string };

        if (name === undefined && data === undefined) {
            return reply.status(400).send({ error: 'No fields to update' });
        }
        if ((name !== undefined && typeof name !== 'string') ||
            (data !== undefined && typeof data !== 'string')) {
            return reply.status(400).send({ error: 'Name and data must be strings' });
        }

        const updated = prepare<PresentationContent>(
            `UPDATE presentations
             SET name = COALESCE(?, name), data = COALESCE(?, data), updated_at = ?
             WHERE id = ? AND user_id = ?
             RETURNING id, name, data, updated_at`
        ).get(name ?? null, data ?? null, new Date().toISOString(), id, user.id);

        if (!updated) {
            return reply.status(404).send({ error: 'Presentation not found' });
        }

        return updated;
    });

    // --- Удаление презентации ---
    app.delete('/:id', async (request, reply) => {
        const user = authenticate(request);
        const { id } = request.params as { id: string };

        const result = prepare(
            'DELETE FROM presentations WHERE id = ? AND user_id = ?'
        ).run(id, user.id);

        if (result.changes === 0) {
            return reply.status(404).send({ error: 'Presentation not found' });
        }

        return reply.status(204).send();
    });
}
