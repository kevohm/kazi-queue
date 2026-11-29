import multer from 'multer'
import path from 'path'

const upload = multer({
    storage: multer.diskStorage({
        destination: 'public/uploads',
        filename: (_, file, callback) => {
            callback(
                null,
                `${crypto.randomUUID()}${path.extname(file.originalname)}`
            )
        },
    }),
    limits: {
        // fileSize: 10 * 1024 * 1024,
        files: 20,
        fields: 10,
        parts: 30,
    },
})

export default {
    upload,
}
