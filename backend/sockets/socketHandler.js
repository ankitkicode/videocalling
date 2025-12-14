const Room = require('../models/Room');
const Message = require('../models/Message');
const User = require('../models/User');

const roomHosts = {}; // roomId -> socketId
const roomState = {}; // roomId -> { peerId: { username, isAudioOn, isVideoOn, peerId } }

module.exports = (io) => {
    io.on('connection', (socket) => {
        console.log('New client connected:', socket.id);

        socket.on('join-room', async ({ roomId, username, peerId, isAudioOn, isVideoOn }) => {
            console.log(`${username} joining room ${roomId} with peerId ${peerId}`);

            socket.join(roomId);
            socket.roomId = roomId; // Store room ID on socket for disconnect handling
            socket.peerId = peerId; // Store Peer ID

            // Initialize room state if not exists
            if (!roomState[roomId]) {
                roomState[roomId] = {};
            }

            // Store user state
            roomState[roomId][peerId] = {
                peerId,
                username,
                isAudioOn,
                isVideoOn
            };

            // Assign host if room has none OR if current host socket ID is invalid
            if (!roomHosts[roomId]) {
                roomHosts[roomId] = socket.id;
                console.log(`Host appointed for room ${roomId}: ${username} (${socket.id})`);
            } else {
                console.log(`Room ${roomId} already has host: ${roomHosts[roomId]}`);
            }

            // Notify others in room
            socket.to(roomId).emit('user-connected', { userId: peerId, username, isAudioOn, isVideoOn });

            // Send existing users' state to the new joiner
            // Filter out self just in case, though roomState includes self now
            const existingUsers = Object.values(roomState[roomId]).filter(u => u.peerId !== peerId);
            socket.emit('existing-participants', existingUsers);

            // Handle Disconnect
            socket.on('disconnect', () => {
                console.log('Client disconnected:', socket.id);

                // Cleanup room state
                if (roomState[roomId] && roomState[roomId][peerId]) {
                    delete roomState[roomId][peerId];
                }

                // If Host leaves, end the room
                if (roomHosts[roomId] === socket.id) {
                    console.log(`Host left room ${roomId}. Ending meeting.`);
                    io.to(roomId).emit('room-ended', { message: 'Host has ended the meeting.' });
                    delete roomHosts[roomId];
                    delete roomState[roomId]; // Clear all state for room

                    // Optional: Force disconnect all peers
                    // io.in(roomId).disconnectSockets();
                } else {
                    socket.to(roomId).emit('user-disconnected', peerId);
                }
            });
        });

        // Media Toggle Events
        socket.on('toggle-media', ({ roomId, type, value }) => {
            // Update server state
            if (roomState[roomId] && roomState[roomId][socket.peerId]) {
                roomState[roomId][socket.peerId][type === 'audio' ? 'isAudioOn' : 'isVideoOn'] = value;
            }

            // Broadcast to everyone else in the room
            // We use the peerId stored on the socket to identify WHO toggled
            socket.to(roomId).emit('user-toggled-media', { peerId: socket.peerId, type, value });
        });

        // Chat Message
        socket.on('send-message', async (data) => {
            try {
                const { roomId, text, username, senderId } = data;
                // emit to room
                io.to(roomId).emit('receive-message', data);

                // Save to DB asynchronously
            } catch (err) {
                console.error("Error in send-message:", err);
            }
        });

        // Typing Indicator
        socket.on('typing', ({ roomId, username }) => {
            socket.to(roomId).emit('typing', { username });
        });

        socket.on('stop-typing', ({ roomId }) => {
            socket.to(roomId).emit('stop-typing');
        });

        // File Sharing
        socket.on('send-file', (data) => {
            const { roomId } = data;
            socket.to(roomId).emit('receive-file', data);
        });
    });
};
