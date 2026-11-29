import env from '../config/env.js'
import session from 'express-session'
import MongoStore from 'connect-mongo'
import config from '../config/index.js'
import mongoose from 'mongoose'

export const sessionName = config.session.name

export function createSessionMiddleware(client) {
    return session({
        name: sessionName,
        secret: config.session.secret,
        resave: false,
        saveUninitialized: false,

        store: MongoStore.create({
            client: mongoose.connection.getClient(),
            collectionName: 'session',
            ttl: config.session.ttlSeconds,
            timestamps: true,
        }),

        cookie: {
            httpOnly: config.session.cookie.httpOnly,
            secure: config.session.cookie.secure,
            sameSite: config.session.cookie.sameSite,
            maxAge: config.session.ttlSeconds,
            signed: true,
        },
    })
}
