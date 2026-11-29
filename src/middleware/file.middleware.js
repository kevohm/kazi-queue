import fileProcessor from '../lib/file/index.js'

function upload(req, res, next) {
    return fileProcessor.upload(req, req, next)
}

export default {
    upload,
}
