import mongoose from 'mongoose'

const fileSchema = new mongoose.Schema(
    {
        originalName: {
            type: String,
            required: true,
            trim: true,
        },
        filename: {
            type: String,
            required: true,
            unique: true,
        },
        mimetype: {
            type: String,
            required: true,
        },
        size: {
            type: Number,
            required: true,
            min: 0,
        },
        path: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
)

const File = mongoose.model('File', fileSchema)

export default File
