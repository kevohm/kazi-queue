import pino from 'pino'

const isDevelopment = process.env.NODE_ENV !== 'production'

const logger = pino({
    level: process.env.LOG_LEVEL || (isDevelopment ? 'debug' : 'info'),

    redact: {
        paths: [
            'password',
            'confirmPassword',
            'passwordHash',
            'req.headers.authorization',
            'req.headers.cookie',
            'res.headers.set-cookie',
            '*.password',
            '*.passwordHash',
        ],
        censor: '[REDACTED]',
    },

    ...(isDevelopment && {
        transport: {
            target: 'pino-pretty',
            options: {
                colorize: true,
                translateTime: 'SYS:standard',
                ignore: 'pid,hostname',
            },
        },
    }),
})

export default logger
