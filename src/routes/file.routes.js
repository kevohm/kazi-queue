import { Router } from 'express'
import fileController from '../controllers/file.controller.js'
import fileMiddleware from '../middleware/file.middleware.js'
import uploadMiddleware from '../middleware/upload.middleware.js'

const router = Router()

router.route('/').get(fileController.getFiles)

router
    .route('/upload')
    .post(uploadMiddleware.upload.array('files'), fileController.uploadFile)

router
    .route('/:id')
    .get(fileController.getFileById)
    // .patch(fileController.updateFile)
    .delete(fileController.deleteFile)

export default router
