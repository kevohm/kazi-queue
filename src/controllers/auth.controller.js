import config from '../config/index.js'
import authService from '../service/auth.service.js'
import { signupSchema, loginSchema } from '../validators/auth.validator.js'

function regenerateSession(req) {
    return new Promise((resolve, reject) => {
        req.session.regenerate((error) => {
            if (error) return reject(error)
            resolve()
        })
    })
}

function saveSession(req) {
    return new Promise((resolve, reject) => {
        req.session.save((error) => {
            if (error) return reject(error)
            resolve()
        })
    })
}

function getValidationErrors(error) {
    return Object.fromEntries(
        error.issues.map((issue) => [issue.path[0] || 'form', issue.message])
    )
}

async function showLogin(req, res) {
    res.render('auth/login', {
        message: null,
        errors: {},
        values: {},
    })
}

async function showSignup(req, res) {
    res.render('auth/signup', {
        message: null,
        errors: {},
        values: {},
    })
}

async function signup(req, res, next) {
    try {
        const result = signupSchema.safeParse(req.body)

        if (!result.success) {
            return res.status(400).render('auth/signup', {
                message: null,
                errors: getValidationErrors(result.error),
                values: {
                    name: req.body.name || '',
                    email: req.body.email || '',
                },
            })
        }

        const { name, email, password } = result.data

        const user = await authService.signup({
            name,
            email,
            password,
        })

        await regenerateSession(req)
        req.session.userId = user._id.toString()
        await saveSession(req)

        return res.redirect('/auth/login')
    } catch (error) {
        if (error.status === 409) {
            return res.status(409).render('auth/signup', {
                message: error.message,
                errors: {},
                values: {
                    name: req.body.name || '',
                    email: req.body.email || '',
                },
            })
        }

        return next(error)
    }
}

async function login(req, res, next) {
    try {
        const result = loginSchema.safeParse(req.body)

        if (!result.success) {
            return res.status(400).render('auth/login', {
                message: null,
                errors: getValidationErrors(result.error),
                values: {
                    email: req.body.email || '',
                },
            })
        }

        const { email, password } = result.data

        const response = await authService.login({ email, password })
        const user = response.data
        if (!user) {
            return res.status(401).render('auth/login', {
                message: response.message,
                errors: {},
                values: {
                    email,
                },
            })
        }

        // Regenerate the session to prevent session fixation.
        await regenerateSession(req)
        req.session.userId = user._id.toString()
        await saveSession(req)

        return res.redirect('/')
    } catch (error) {
        console.log(error)
        return next(error)
    }
}

function logout(req, res, next) {
    req.session.destroy((error) => {
        if (error) return next(error)

        res.clearCookie(config.session.name)
        return res.redirect('/auth/login')
    })
}

export default {
    showLogin,
    showSignup,
    signup,
    login,
    logout,
}
