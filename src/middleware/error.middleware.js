import multer from 'multer'
import mongoose from 'mongoose'

/**
 * Centralized Express error handler.
 *
 * @param {Error} error
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export function errorHandler(error, req, res, next) {
    let statusCode = error.statusCode || error.status || 500
    let message = error.message || 'Internal server error'

    // Multer errors
    if (error instanceof multer.MulterError) {
        statusCode = 400

        const multerErrors = {
            LIMIT_FILE_SIZE: 'File size exceeds the allowed limit.',
            LIMIT_FILE_COUNT: 'Too many files uploaded.',
            LIMIT_UNEXPECTED_FILE: 'Unexpected file field.',
            LIMIT_FIELD_COUNT: 'Too many fields.',
            LIMIT_PART_COUNT: 'Too many multipart sections.',
            LIMIT_FIELD_KEY: 'Field name is too long.',
            LIMIT_FIELD_VALUE: 'Field value is too large.',
        }

        message = multerErrors[error.code] || 'File upload failed.'
    }

    // Mongoose validation errors
    else if (error instanceof mongoose.Error.ValidationError) {
        statusCode = 400
        message = Object.values(error.errors)
            .map((item) => item.message)
            .join(', ')
    }

    // MongoDB duplicate key error
    else if (error.code === 11000) {
        statusCode = 409
        message = 'A record with this value already exists.'
    }

    // Mongoose cast errors
    else if (error instanceof mongoose.Error.CastError) {
        statusCode = 400
        message = 'Invalid resource identifier or value.'
    }

    // Log unexpected errors
    if (statusCode >= 500) {
        console.error(error)
    }

    res.status(statusCode).json({
        success: false,
        message,
    })
}
