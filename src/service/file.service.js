import File from '../model/file.js'
import path from 'node:path'
import fs from 'node:fs/promises'
import logger from '../config/logger.js'

/**
 * @typedef {Object} UploadedFile
 * @property {string} fieldname
 * @property {string} originalname
 * @property {string} encoding
 * @property {string} mimetype
 * @property {string} path
 * @property {string} destination
 * @property {string} filename
 * @property {number} size
 */

/**
 * @param {UploadedFile[]} [files=[]]
 * @returns {Promise<import('mongoose').Types.ObjectId[]>}
 */
async function uploadFile(files = []) {
    if (!files.length) return []

    const fileUploaded = files.map((file) => ({
        originalName: file.originalname,
        filename: file.filename,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path,
    }))

    const filesAdded = await File.insertMany(fileUploaded)

    return filesAdded.map((file) => file._id)
}

/**
 * @param {Object} [filters={}]
 * @returns {Promise<import('../model/file.js').default[]>}
 */
async function getFiles(filters = { limit: 10, page: 1 }) {
    const skip = filters.limit * (filters.page - 1)
    
    const files = await File.find().sort({ createdAt: -1 }).sort({ createdAt: -1 })
        .limit(filters.limit)
        .skip(skip)
        .lean();
    
    return files.map(file => ({
        ...file,
        formattedDate: file.createdAt
            ? new Date(file.createdAt).toLocaleString()
            : '—'
    }));
}

/**
 * @param {string} id
 */
async function getFileById(id) {
    return File.findById(id)
}

/**
 * @param {string} id
 * @param {Object} updates
 */
async function updateFile(id, updates) {
    return File.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
    })
}

/**
 * @param {string} id
 */
async function deleteFile(id) {
    // add a job for this and track it
    const file = await getFileById(id)
    await File.findByIdAndDelete(id)
    try {
        await fs.rm(file.path)
        logger.info(`Deleting ${file.filename} on path ${file.path}`)
    } catch { }

    return file
}

export default {
    uploadFile,
    getFiles,
    getFileById,
    updateFile,
    deleteFile,
}
