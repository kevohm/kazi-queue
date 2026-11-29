import express from 'express'
import requireAuth from '../middleware/require-auth.js'
import fileService from '../service/file.service.js'

const router = express.Router()

router.get('/', requireAuth, async (req, res) => {
    const files = await fileService.getFiles(req.query)

    res.render('dashboard', {
        user: req.user,
        jobs: [],
        files,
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
