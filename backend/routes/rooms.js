const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const Room = require('../models/Room');

// Create a new room
router.post('/create', async (req, res) => {
    try {
        const roomId = uuidv4();
        const newRoom = new Room({
            roomId: roomId,
            isActive: true
        });

        await newRoom.save();

        res.status(201).json({ success: true, roomId: roomId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error creating room' });
    }
});

// Validate room existence
router.get('/:roomId', async (req, res) => {
    try {
        const { roomId } = req.params;
        const room = await Room.findOne({ roomId: roomId, isActive: true });

        if (room) {
            res.status(200).json({ success: true, valid: true });
        } else {
            res.status(404).json({ success: false, valid: false, message: 'Room not found or inactive' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error validating room' });
    }
});

module.exports = router;
