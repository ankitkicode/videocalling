const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true },
    socketId: { type: String }, // Can change on reconnect
    currentRoom: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
    isOnline: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
