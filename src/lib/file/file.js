export class UFile {
    constructor(opts = {}) {
        this.status = 'pending'
        this.isCompleted = false
        this.error = opts.error ?? null
        this.file = opts.file ?? null

        this.originalname = opts.originalname ?? null
        this.mimetype = opts.mimetype ?? null
        this.encoding = opts.encoding ?? null

        this.size = 0
        this.chunks = opts.chunks ?? []
    }

    addChunk(chunk) {
        if (this.status !== 'pending') return

        this.chunks.push(chunk)
        this.size += chunk.length
    }

    setError(err) {
        if (this.error) return

        this.error = err
        this.setStatus('error')
        this.chunks = []
    }

    setFile(file) {
        this.file = file
    }

    setFileFromChunks() {
        if (this.error) return

        this.file = Buffer.concat(this.chunks)
        this.chunks = []
    }

    setIsCompleted(state) {
        this.isCompleted = state
    }

    setStatus(status) {
        const validStatuses = ['pending', 'completed', 'error']

        if (!validStatuses.includes(status)) {
            throw new Error(`Invalid status provided: ${status}`)
        }

        if (this.error && status === 'completed') {
            throw new Error('Cannot complete a file with an error')
        }

        this.status = status
        this.isCompleted = status === 'completed'
    }
}
