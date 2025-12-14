const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const { ExpressPeerServer } = require('peer');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const server = createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

const roomRoutes = require('./routes/rooms');
app.use('/api/rooms', roomRoutes);

// Socket.io Setup
const io = new Server(server, {
    cors: {
        origin: "*", // In production, replace with frontend URL
        methods: ["GET", "POST"]
    },
    maxHttpBufferSize: 1e7 // Increase payload size limit to 10MB
});

// PeerJS Server
const peerServer = ExpressPeerServer(server, {
    debug: true,
    path: '/'
});

app.use('/peerjs', peerServer);

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/videocall')
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Basic Route
app.get('/', (req, res) => {
    res.send('Video Calling API is running');
});

const socketHandler = require('./sockets/socketHandler');

// Socket Events
socketHandler(io);

const PORT = process.env.PORT || 5001;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`PeerJS server running on path /peerjs`);
});
