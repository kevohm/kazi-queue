import env from './env.js'

// export const port = env.get('PORT', '5173')
// export const mongoUri = env.get('MONGODB_URI')
// export const sessionSecret = env.get('SESSION_SECRET')

const nodeEnv = env.get('NODE_ENV', 'development')
const port = Number(env.get('PORT', '5173'))
const sessionTtlSeconds = Number(env.get('SESSION_TTL_SECONDS', '14400000'))

1000

const corsOrigins = env
    .get('CORS_ORIGIN', 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535')
}

if (!Number.isInteger(sessionTtlSeconds) || sessionTtlSeconds <= 0) {
    throw new Error('SESSION_TTL_SECONDS must be a positive integer')
}

const config = {
    app: {
        port,
        nodeEnv,
        isProduction: nodeEnv === 'production',
    },

    db: {
        mongoUri: env.get('MONGODB_URI'),
    },

    session: {
        name: env.get('SESSION_NAME', '__kq_ssid'),
        secret: env.get('SESSION_SECRET'),
        ttlSeconds: sessionTtlSeconds,
        cookie: {
            httpOnly: true,
            secure: nodeEnv === 'production',
            sameSite: 'lax',
        },
    },

    cors: {
        origin: corsOrigins,
        credentials: true,
    },
}

export default config
