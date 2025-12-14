const mongoose = require('mongoose');

const SharedFileSchema = new mongoose.Schema({
    originalName: { type: String, required: true },
    filename: { type: String, required: true }, // Stored filename
    mimetype: { type: String },
    size: { type: Number },
    uploader: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' }
}, { timestamps: true });

module.exports = mongoose.model('SharedFile', SharedFileSchema);
