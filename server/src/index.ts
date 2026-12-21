import Fastify from 'fastify';
import path, {join} from 'path';
import {fileURLToPath} from 'url';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import staticPlugin from '@fastify/static';
import authRoutes from './routes/auth.js';
import presentationRoutes from './routes/presentations.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = Fastify({logger: true});

await app.register(cors, {
    origin: true,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'DELETE'],
});

await app.register(helmet);

app.addContentTypeParser('multipart/form-data', (_request, _payload, done) => {
    done(null);
});

await app.register(staticPlugin, {
    root: join(__dirname, '..', 'uploads'),
    prefix: '/uploads/',
});


app.register(authRoutes, {prefix: '/api/auth'});
app.register(presentationRoutes, {prefix: '/api/presentations'});

const port = Number(process.env.PORT ?? 3000);
await app.listen({port, host: '0.0.0.0'});
