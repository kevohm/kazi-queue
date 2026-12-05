import express from 'express'
import requireAuth from '../middleware/require-auth.js'
import fileService from '../service/file.service.js'

const router = express.Router()

router.get('/', requireAuth, async (req, res) => {
    const files = await fileService.getFiles(req.query)

    const formattedFiles = files.map(file => ({
        ...file,
        formattedDate: file.createdAt
            ? new Date(file.createdAt).toLocaleString()
            : '—'
    }));

    const username =
        typeof req.user?.name === 'string' && req.user.name.trim()
            ? req.user.name.trim()
            : 'Unknown';



    res.render('dashboard.html', {
        user: {
            ...req.user,
            name: username,
            initials: username.charAt(0).toUpperCase()
        },
        files: formattedFiles,
    })
})

router.get('/documents/new', requireAuth, (req, res) => {
    res.render('documents/create', {
        user: req.user,
    })
})

router.get('/documents', requireAuth, async (req, res) => {
    const files = await fileService.getFiles(req.query)
    res.render('documents/view', {
        user: req.user,
        files,
    })
})

export default router
