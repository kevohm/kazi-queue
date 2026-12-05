import { fileURLToPath } from 'node:url'
import path from 'node:path'
import createError from 'http-errors'
import express from 'express'
import cookieParser from 'cookie-parser'
import logger from 'morgan'

import env from './src/config/env.js'
import indexRouter from './src/routes/pages.routes.js'
import authRoutes from './src/routes/auth.routes.js'
import requestLogger from './src/middleware/request-logger.js'
import { createSessionMiddleware } from './src/middleware/session.js'

import filerouter from './src/routes/file.routes.js'
import { errorHandler } from './src/middleware/error.middleware.js'
import mongoose from 'mongoose'
import config from './src/config/index.js'
import dns from 'node:dns'
import methodOverride from 'method-override'
import nunjucks from 'nunjucks'

dns.setServers(['1.1.1.1', '8.8.8.8'])

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

// view engine setup
nunjucks.configure('views', {
    express: app,
    watch:true
})


app.set('view engine', 'html');

// app.set('views', path.join(__dirname, 'views'))
// app.set('view engine', 'pug');




app.use(methodOverride('_method'))

app.use(logger('dev'))
app.use(express.json())
app.use(express.urlencoded({ extended: false }))
app.use(cookieParser())

app.use(
    '/public',
    express.static(path.join(__dirname, 'public'), {
        dotfiles: 'deny',
    })
)

await mongoose.connect(config.db.mongoUri)

app.use(createSessionMiddleware(mongoose.connection.getClient()))
app.use(requestLogger)

app.use('/auth', authRoutes)
app.use('/file', filerouter)
app.use('/', indexRouter)

// catch 404 and forward to error handler
app.use(errorHandler)

// error handler
app.use((err, req, res, next) => {
    res.locals.message = err.message
    res.locals.error = env.development ? err : {}

    res.status(err.status || 500)
    res.render('error')
})

export default app
