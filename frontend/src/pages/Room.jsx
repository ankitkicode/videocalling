import React, { useEffect, useState, useRef } from 'react';
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import Peer from 'peerjs';
import { useSocket } from '../context/SocketContext';
import useStore from '../store/useStore';
import VideoGrid from '../components/VideoGrid';
import Controls from '../components/Controls';
import ChatPanel from '../components/ChatPanel';
import JoinModal from '../components/JoinModal';
import toast from 'react-hot-toast';

const Room = () => {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const { state } = useLocation(); // Get passed state
    const [username, setUsername] = useState(state?.username || ''); // Init from state or empty
    const [isJoinModalOpen, setIsJoinModalOpen] = useState(!state?.username); // Open modal if no username


    const socket = useSocket();
    const { setStream, addPeer, removePeer, stream: localStream, isScreenSharing } = useStore();

    const [isChatOpen, setIsChatOpen] = useState(false);
    const peerRef = useRef(null);
    const peersRef = useRef({}); // Keep track of peer connections to close them

    useEffect(() => {
        if (!socket || !username) return; // Wait for username

        // 1. Get User Media
        const init = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true,
                });
                setStream(stream);

                // 2. Initialize PeerJS
                // In dev: host: '/', port: 5001, path: '/peerjs'
                // In production: adjust config
                const peer = new Peer(undefined, {
                    host: window.location.hostname,
                    port: 5001,
                    path: '/peerjs'
                });

                peerRef.current = peer;

                peer.on('open', (id) => {
                    console.log('My Peer ID:', id);
                    if (socket) {
                        const { isAudioOn, isVideoOn } = useStore.getState();
                        socket.emit('join-room', {
                            roomId,
                            username,
                            peerId: id,
                            isAudioOn,
                            isVideoOn
                        });
                    }
                });

                // 3. Handle Incoming Calls (Answer)
                peer.on('call', (call) => {
                    console.log('Receiving call from', call.peer);

                    const callerUsername = call.metadata?.username || 'Guest';
                    useStore.getState().setPeerUsername(call.peer, callerUsername);

                    call.answer(stream); // Answer with my stream

                    call.on('stream', (userVideoStream) => {
                        console.log('Relaying stream from', call.peer);
                        addPeer(call.peer, userVideoStream);
                    });

                    peersRef.current[call.peer] = call;
                });

                // 4. Socket Events
                socket.on('user-connected', ({ userId, username: newUserName, isAudioOn, isVideoOn }) => {
                    console.log('User connected:', userId, newUserName);
                    toast.success(`${newUserName} joined the meeting`);

                    // Store username and initial media state
                    const store = useStore.getState();
                    store.setPeerUsername(userId, newUserName);
                    // We need a way to set initial media state without triggering toggles yet, 
                    // or just update it directly.
                    // Let's rely on updatePeerMedia for now, or just let 'addPeer' default to true 
                    // and then update if false.
                    if (isAudioOn !== undefined) store.updatePeerMedia(userId, 'audio', isAudioOn);
                    if (isVideoOn !== undefined) store.updatePeerMedia(userId, 'video', isVideoOn);

                    connectToNewUser(userId, stream, peer);
                });

                socket.on('existing-participants', (participants) => {
                    console.log('Existing participants:', participants);
                    const store = useStore.getState();
                    participants.forEach(p => {
                        // We act proactively to set their username/media state 
                        // so valid data exists even before their stream arrives or if they are mute.
                        store.setPeerUsername(p.peerId, p.username);
                        store.updatePeerMedia(p.peerId, 'audio', p.isAudioOn);
                        store.updatePeerMedia(p.peerId, 'video', p.isVideoOn);
                    });
                });

                socket.on('user-disconnected', (userId) => {
                    console.log('User disconnected:', userId);
                    if (peersRef.current[userId]) {
                        peersRef.current[userId].close();
                        delete peersRef.current[userId];
                    }
                    removePeer(userId);
                    toast(`${userId} left the meeting`);
                });

                socket.on('room-ended', ({ message }) => {
                    toast.error(message || 'Meeting ended by host');
                    setTimeout(() => {
                        navigate('/');
                        window.location.reload();
                    }, 2000);
                });

                socket.on('user-toggled-media', ({ peerId, type, value }) => {
                    useStore.getState().updatePeerMedia(peerId, type, value);
                });


            } catch (err) {
                console.error('Failed to get media stream', err);
                if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
                    toast.error('Mobile/Network access requires HTTPS');
                } else {
                    toast.error('Could not access Camera/Microphone');
                }
            }
        };

        init();

        return () => {
            // Cleanup logic
            if (localStream) {
                localStream.getTracks().forEach(track => track.stop());
            }
            if (socket) {
                socket.off('room-ended');
                socket.off('user-connected');
                socket.off('user-disconnected');
            }
        };
    }, [socket, roomId, username]);

    const connectToNewUser = (userId, stream, peer) => {
        // Call the new user
        // Call the new user and send my username
        console.log('Calling new user:', userId);
        const call = peer.call(userId, stream, {
            metadata: { username: username }
        });

        call.on('stream', (userVideoStream) => {
            console.log('Received stream from called user', userId);
            // We might already have the username from 'user-connected' event
            addPeer(userId, userVideoStream);
        });

        call.on('close', () => {
            removePeer(userId);
        });

        peersRef.current[userId] = call;
    };

    const switchStreamTrack = (stream) => {
        const videoTrack = stream.getVideoTracks()[0];

        // Replace track in all peer connections
        Object.values(peersRef.current).forEach(call => {
            const sender = call.peerConnection.getSenders().find(s => s.track.kind === 'video');
            if (sender) {
                sender.replaceTrack(videoTrack).catch(err => console.error('Failed to replace track', err));
            }
        });
    };

    const toggleScreenShare = async () => {
        try {
            if (!useStore.getState().isScreenSharing) {
                const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
                const screenTrack = screenStream.getVideoTracks()[0];

                const audioTrack = localStream.getAudioTracks()[0];
                const newStream = new MediaStream([screenTrack, audioTrack]);

                setStream(newStream);
                switchStreamTrack(newStream);

                useStore.setState({ isScreenSharing: true });

                screenTrack.onended = () => {
                    stopScreenShare();
                };

            } else {
                stopScreenShare();
            }
        } catch (err) {
            console.error('Screen share error', err);
        }
    };

    const stopScreenShare = async () => {
        try {
            const cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            const videoTrack = cameraStream.getVideoTracks()[0];
            const audioTrack = localStream.getAudioTracks()[0];

            const newStream = new MediaStream([videoTrack, audioTrack]);
            setStream(newStream);
            switchStreamTrack(newStream);

            useStore.setState({ isScreenSharing: false });
        } catch (err) {
            console.error('Failed to revert to camera', err);
        }
    };

    const [messages, setMessages] = useState([]);
    const { unreadMessages, incrementUnreadMessages, setUnreadMessages } = useStore();

    // Helper to add or update message
    const upsertMessage = (newMessage) => {
        setMessages((prev) => {
            const index = prev.findIndex(m => m.id === newMessage.id);
            if (index !== -1) {
                // Update existing
                const updated = [...prev];
                updated[index] = { ...updated[index], ...newMessage };
                return updated;
            } else {
                // Append new
                return [...prev, newMessage];
            }
        });
    };

    useEffect(() => {
        if (!socket) return;

        const handleReceiveMessage = (data) => {
            // Data from server is "confirmed"
            upsertMessage({ ...data, status: 'sent' });

            if (!isChatOpen && data.username !== username) {
                incrementUnreadMessages();
                toast(`New message from ${data.username}`);
            }
        };

        socket.on('receive-message', handleReceiveMessage);

        return () => {
            socket.off('receive-message', handleReceiveMessage);
        };
    }, [socket, isChatOpen, incrementUnreadMessages, username]);

    const sendMessage = (msgContent) => {
        if (!socket) return;

        // 1. Create Optimistic Message with unique ID
        const tempId = crypto.randomUUID();
        const msgData = {
            id: tempId, // Unique ID for dedup
            roomId,
            username,
            ...msgContent, // text or file details
            time: new Date().toLocaleTimeString(),
            status: 'sending' // Initial status
        };

        // 2. Add to UI immediately
        upsertMessage(msgData);

        // 3. Emit with Ack
        socket.emit('send-message', msgData, (response) => {
            if (response?.status === 'ok') {
                upsertMessage({ ...msgData, status: 'sent' });
            } else {
                upsertMessage({ ...msgData, status: 'error' });
                toast.error('Failed to send message');
            }
        });
    };

    // Reset unread when chat opens
    useEffect(() => {
        if (isChatOpen) {
            setUnreadMessages(0);
        }
    }, [isChatOpen, setUnreadMessages]);

    const handleJoin = (name) => {
        setUsername(name);
        setIsJoinModalOpen(false);
    };

    if (isJoinModalOpen) {
        return <JoinModal onJoin={handleJoin} />;
    }

    return (
        <div className="flex h-screen bg-gray-900 overflow-hidden relative text-white">
            <div className="flex flex-col flex-1 min-w-0">
                {/* Header (Optional, maybe just room ID overlay) */}

                {/* Helper for Copy Link */}
                <div className="absolute top-4 left-4 z-10 bg-gray-800/80 px-3 py-1 rounded-full text-sm flex gap-2 items-center">
                    <span>Room: {roomId}</span>
                    <button
                        className="text-blue-400 hover:text-blue-300 font-bold"
                        onClick={() => {
                            navigator.clipboard.writeText(window.location.origin + '/room/' + roomId);
                            toast.success('Link copied!');
                        }}
                    >
                        Copy Link
                    </button>
                </div>

                {/* Video Grid */}
                <VideoGrid localStream={localStream} localUsername={username} />

                {/* Controls */}
                <Controls
                    toggleChat={() => setIsChatOpen(!isChatOpen)}
                    isChatOpen={isChatOpen}
                    onScreenShare={toggleScreenShare}
                    isScreenSharing={isScreenSharing}
                />
            </div>

            {/* Chat Panel */}
            {isChatOpen && (
                <ChatPanel
                    isOpen={isChatOpen}
                    onClose={() => setIsChatOpen(false)}
                    roomId={roomId}
                    username={username}
                    messages={messages}
                    sendMessage={sendMessage} // Pass the function
                />
            )}
        </div>
    );
};

export default Room;
