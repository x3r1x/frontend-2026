import type { FastifyRequest } from 'fastify';
import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

type User = { id: string; email: string };

export function signToken(user: User): string {
    return jwt.sign(user, SECRET, { expiresIn: '7d' });
}

export function authenticate(request: FastifyRequest): User {
    const authorization = request.headers.authorization;
    if (!authorization?.startsWith('Bearer ')) {
        throw Object.assign(new Error('Unauthorized: No token provided'), { statusCode: 401 });
    }

    try {
        const payload = jwt.verify(authorization.slice(7), SECRET);
        if (typeof payload !== 'string' && typeof payload.id === 'string' && typeof payload.email === 'string') {
            return { id: payload.id, email: payload.email };
        }
    } catch {
        throw Object.assign(new Error('Unauthorized: Invalid token'), { statusCode: 401 });
    }
    throw Object.assign(new Error('Unauthorized: Invalid token'), { statusCode: 401 });
}
