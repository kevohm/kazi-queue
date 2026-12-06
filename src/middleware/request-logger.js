const colors = {
    reset: '\x1b[0m',
    dim: '\x1b[2m',
    green: '\x1b[32m',
    cyan: '\x1b[36m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
}

const colorize = (value, color) =>
    process.stdout.isTTY ? `${color}${value}${colors.reset}` : value

const methodColors = {
    GET: colors.green,
    POST: colors.cyan,
    PUT: colors.yellow,
    PATCH: colors.magenta,
    DELETE: colors.red,
}

const getStatusColor = (status) => {
    if (status >= 500) return colors.red
    if (status >= 400) return colors.yellow
    if (status >= 300) return colors.cyan
    return colors.green
}

const formatBytes = (value) => {
    const bytes = Number(value) || 0

    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const requestLogger = (req, res, next) => {
    if (req.path === '/health') return next()

    const start = process.hrtime.bigint()

    res.locals.currentPath = req.path; // or req.originalUrl

    res.on('finish', () => {
        const duration = Number(process.hrtime.bigint() - start) / 1e6

        const method = req.method
        const path = req.path
        const status = res.statusCode
        const size = formatBytes(res.getHeader('content-length'))

        const timestamp = new Date().toLocaleTimeString()

        const output = [
            colorize(timestamp, colors.dim),
            colorize(method.padEnd(6), methodColors[method] || colors.blue),
            path,
            colorize(String(status), getStatusColor(status)),
            colorize(`${duration.toFixed(1)}ms`, colors.dim),
            colorize(size, colors.dim),
        ].join('  ')

        console.log(output)
    })

    next()
}

export default requestLogger
