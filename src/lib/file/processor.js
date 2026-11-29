import busboy from 'busboy'
import { UFile } from './file.js'

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function upload(req, res, next) {
    let bb

    try {
        bb = busboy({
            headers: req.headers,
            limits: {
                fieldNameSize: 100,
                fields: 2,
                files: 2,
                fieldSize: 1024 * 1024,
                fileSize: 5 * 1024 * 1024,
            },
        })
    } catch (err) {
        return next(err)
    }

    /**
     * @type {Record<string, UFile[]>}
     */
    const files = Object.create(null)

    const fields = Object.create(null)

    let uploadError = null
    let hasCalledNext = false

    function setError(err) {
        if (!uploadError) {
            uploadError = err
        }
    }

    function finish(err) {
        if (hasCalledNext) return

        hasCalledNext = true
        next(err)
    }

    bb.on('file', (fieldname, file, info) => {
        if (!files[fieldname]) {
            files[fieldname] = []
        }

        const fileUploaded = new UFile({
            originalname: info.filename,
            mimetype: info.mimeType,
            encoding: info.encoding,
        })

        files[fieldname].push(fileUploaded)

        file.on('data', (chunk) => {
            fileUploaded.addChunk(chunk)
        })

        file.on('error', (err) => {
            fileUploaded.setError(err)
            setError(err)
        })

        file.on('limit', () => {
            const err = new Error(`File size limit exceeded: ${info.filename}`)

            fileUploaded.setError(err)
            setError(err)
        })

        file.on('end', () => {
            if (fileUploaded.error) return

            fileUploaded.setFileFromChunks()
            fileUploaded.setStatus('completed')
        })
    })

    bb.on('field', (name, value, info) => {
        if (info.nameTruncated || info.valueTruncated) {
            setError(new Error(`Field limit exceeded: ${name}`))
            return
        }

        // Preserve multiple values for the same field.
        if (Object.hasOwn(fields, name)) {
            if (!Array.isArray(fields[name])) {
                fields[name] = [fields[name]]
            }

            fields[name].push(value)
        } else {
            fields[name] = value
        }
    })

    bb.on('filesLimit', () => {
        setError(new Error('Maximum number of files exceeded'))
    })

    bb.on('fieldsLimit', () => {
        setError(new Error('Maximum number of fields exceeded'))
    })

    bb.on('error', (err) => {
        setError(err)
    })

    bb.on('close', () => {
        const uploadedFiles = Object.values(files).flat()

        for (const file of uploadedFiles) {
            if (file.status !== 'completed') {
                setError(
                    file.error ?? new Error('File upload did not complete')
                )
            }
        }

        if (uploadError) {
            return finish(uploadError)
        }

        req.files = files
        req.body = fields

        finish()
    })

    req.on('aborted', () => {
        const err = new Error('Request aborted')
        setError(err)
        bb.destroy()
        finish(err)
    })

    req.on('error', (err) => {
        setError(err)
        bb.destroy()
        finish(err)
    })

    req.pipe(bb)
}

export default {
    upload,
}
