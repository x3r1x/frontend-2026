// server/src/routes/auth.ts
import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcrypt';
import { signToken } from '../middleware/auth.js';
import { prepare } from '../db.js';

const SALT_ROUNDS = 10;
type UserRow = { id: string; email: string; password: string };

export default async function authRoutes(app: FastifyInstance): Promise<void> {
    // --- Регистрация ---
    app.post('/register', async (request, reply) => {
        // Парсим тело запроса
        const body = request.body as { email: string; password: string };
        const { email, password } = body ?? {};

        // Валидация
        if (typeof email !== 'string' || !email || typeof password !== 'string' || !password) {
            return reply.status(400).send({ error: 'Email and password are required' });
        }
        if (password.length < 6) {
            return reply.status(400).send({ error: 'Password must be at least 6 characters' });
        }

        // Проверяем, не занят ли email
        const existing = prepare('SELECT id FROM users WHERE email = ?').get(email);
        if (existing) {
            return reply.status(409).send({ error: 'Email already registered' });
        }

        // Хешируем пароль (bcrypt генерирует случайный salt)
        const hash = await bcrypt.hash(password, SALT_ROUNDS);

        // Создаём пользователя
        const id = crypto.randomUUID();
        prepare(
            'INSERT INTO users (id, email, password) VALUES (?, ?, ?)'
        ).run(id, email, hash);

        // Генерируем JWT-токен
        const token = signToken({ id, email });

        // Возвращаем токен и данные пользователя (без пароля!)
        return reply.status(201).send({
            token,
            user: { id, email },
        });
    });

    // --- Логин ---
    app.post('/login', async (request, reply) => {
        const body = request.body as { email: string; password: string };
        const { email, password } = body ?? {};

        if (typeof email !== 'string' || !email || typeof password !== 'string' || !password) {
            return reply.status(400).send({ error: 'Email and password are required' });
        }

        // Ищем пользователя
        const user = prepare<UserRow>('SELECT id, email, password FROM users WHERE email = ?').get(email);
        if (!user) {
            // Для безопасности возвращаем ту же ошибку, что и при неверном пароле
            return reply.status(401).send({ error: 'Invalid credentials' });
        }

        // Сравниваем пароль с хешем
        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            return reply.status(401).send({ error: 'Invalid credentials' });
        }

        // Генерируем токен
        const token = signToken({ id: user.id, email: user.email });

        return {
            token,
            user: { id: user.id, email: user.email },
        };
    });
}
