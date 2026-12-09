import Fastify from 'fastify';
import { mkdir } from 'node:fs/promises';
import path, { join } from 'path';
import { fileURLToPath } from 'url';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import staticPlugin from '@fastify/static';
import authRoutes from './routes/auth.js';
import presentationRoutes from './routes/presentations.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = Fastify({ logger: true }); // logger: true — логирование запросов

// --- Регистрация плагинов (middleware) ---

// CORS — разрешает запросы с фронтенда (localhost:5173)
await app.register(cors, { origin: true });

// Helmet — защитные HTTP-заголовки
await app.register(helmet);

// Статические файлы — раздача uploads
const uploads = join(__dirname, '..', 'uploads');
await mkdir(uploads, { recursive: true });
await app.register(staticPlugin, {
    root: uploads,
    prefix: '/uploads/',
});

// --- Регистрация маршрутов ---

app.register(authRoutes, { prefix: '/api/auth' });
app.register(presentationRoutes, { prefix: '/api/presentations' });

// --- Запуск сервера ---

const port = Number(process.env.PORT ?? 3000);
await app.listen({ port, host: '0.0.0.0' });
