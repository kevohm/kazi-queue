import fileService from '../service/file.service.js'

async function uploadFile(req, res, next) {
    try {
        const results = await fileService.uploadFile(req.files)
        return res.redirect('/')
    } catch (error) {
        next(error)
    }
}

async function getFiles(req, res, next) {
    try {
        const files = await fileService.getFiles(req.query)
        return res.status(200).json(files)
    } catch (error) {
        next(error)
    }
}

async function getFileById(req, res, next) {
    try {
        const file = await fileService.getFileById(req.params.id)

        if (!file) {
            return res.status(404).json({ message: 'File not found' })
        }

        return res.status(200).json(file)
    } catch (error) {
        next(error)
    }
}

async function updateFile(req, res, next) {
    try {
        const file = await fileService.updateFile(req.params.id, req.body)

        if (!file) {
            return res.status(404).json({ message: 'File not found' })
        }

        return res.status(200).json(file)
    } catch (error) {
        next(error)
    }
}

async function deleteFile(req, res, next) {
    try {
        const file = await fileService.deleteFile(req.params.id)

        if (!file) {
            return res.status(404).json({ message: 'File not found' })
        }

        return res.redirect('/')
    } catch (error) {
        next(error)
    }
}

export default {
    uploadFile,
    getFiles,
    getFileById,
    updateFile,
    deleteFile,
}
