import React from 'react';
import { Mic, MicOff, Video, VideoOff, Phone, Monitor, MessageSquare } from 'lucide-react';
import useStore from '../store/useStore';
import { useNavigate, useParams } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';

const Controls = ({ toggleChat, isChatOpen, onScreenShare }) => {
    const { isVideoOn, toggleVideo, isAudioOn, toggleAudio, stream, isScreenSharing, unreadMessages } = useStore();
    const navigate = useNavigate();
    const socket = useSocket();
    const { roomId } = useParams(); // Need roomId to emit event

    const handleToggleVideo = () => {
        const newStatus = !isVideoOn;
        toggleVideo();
        if (stream) {
            stream.getVideoTracks()[0].enabled = newStatus;
        }
        socket?.emit('toggle-media', { roomId, type: 'video', value: newStatus });
    };

    const handleToggleAudio = () => {
        const newStatus = !isAudioOn;
        toggleAudio();
        if (stream) {
            stream.getAudioTracks()[0].enabled = newStatus;
        }
        socket?.emit('toggle-media', { roomId, type: 'audio', value: newStatus });
    };

    const leaveMeeting = () => {
        navigate('/');
        window.location.reload(); // Quick cleanup
    };

    return (
        <div className="h-20 bg-gray-900 border-t border-gray-800 flex items-center justify-center gap-4 px-4">
            <button
                onClick={handleToggleAudio}
                className={`p-3 rounded-full ${isAudioOn ? 'bg-gray-700 hover:bg-gray-600' : 'bg-red-500 hover:bg-red-600'} transition`}
            >
                {isAudioOn ? <Mic className="text-white" /> : <MicOff className="text-white" />}
            </button>

            <button
                onClick={handleToggleVideo}
                className={`p-3 rounded-full ${isVideoOn ? 'bg-gray-700 hover:bg-gray-600' : 'bg-red-500 hover:bg-red-600'} transition`}
            >
                {isVideoOn ? <Video className="text-white" /> : <VideoOff className="text-white" />}
            </button>

            <button
                onClick={onScreenShare || (() => alert("Screen share not implemented"))}
                className={`p-3 rounded-full ${isScreenSharing ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'} transition`}
            >
                <Monitor className="text-white" />
            </button>

            <button
                onClick={leaveMeeting}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded-full font-semibold ml-4 mr-4"
            >
                <Phone className="inline-block mr-2 w-5 h-5 fill-current" />
                Leave
            </button>

            <button
                onClick={toggleChat}
                className={`p-3 rounded-full ${isChatOpen ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'} transition relative`}
            >
                <MessageSquare className="text-white" />
                {unreadMessages > 0 && (
                    <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {unreadMessages}
                    </span>
                )}
            </button>
        </div>
    );
};

export default Controls;
