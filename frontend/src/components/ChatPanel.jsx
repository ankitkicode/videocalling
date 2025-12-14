import React, { useState, useEffect, useRef } from 'react';
import { Send, File, X, Paperclip } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import useStore from '../store/useStore';
import toast from 'react-hot-toast';

const ChatPanel = ({ isOpen, onClose, roomId, username, messages, sendMessage }) => {
    const socket = useSocket();
    // const [messages, setMessages] = useState([]); // REMOVE local state
    const [newMessage, setNewMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef();

    const fileInputRef = useRef();

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        // Call parent sendMessage
        sendMessage({
            text: newMessage,
            type: 'text'
        });

        setNewMessage('');
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 10 * 1024 * 1024) { // 10MB limit matches server
            toast.error('File too large (max 10MB)');
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            sendMessage({ // Call parent
                fileName: file.name,
                fileType: file.type,
                fileContent: reader.result,
                type: 'file'
            });
        };
        reader.readAsDataURL(file);
    };

    // ... scroll effect ...
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);


    if (!isOpen) return null;

    const renderMessage = (msg) => {
        if (msg.type === 'file') {
            const isImage = msg.fileType?.startsWith('image/');
            const isVideo = msg.fileType?.startsWith('video/');

            return (
                <div className="flex flex-col gap-1">
                    {isImage && (
                        <div className="rounded-lg overflow-hidden border border-gray-600 mb-1">
                            <img
                                src={msg.fileContent}
                                alt={msg.fileName}
                                className="max-w-full h-auto max-h-48 object-cover"
                            />
                        </div>
                    )}
                    {isVideo && (
                        <div className="rounded-lg overflow-hidden border border-gray-600 mb-1">
                            <video
                                src={msg.fileContent}
                                controls
                                className="max-w-full h-auto max-h-48"
                            />
                        </div>
                    )}
                    {!isImage && !isVideo && (
                        <div className="flex items-center gap-2">
                            <File size={16} />
                            <span className="font-semibold break-all">{msg.fileName}</span>
                        </div>
                    )}

                    <a
                        href={msg.fileContent}
                        download={msg.fileName}
                        className="text-xs underline text-blue-200 hover:text-white"
                    >
                        Download {isImage ? 'Image' : isVideo ? 'Video' : 'File'}
                    </a>
                </div>
            );
        }
        return <p>{msg.text}</p>;
    };

    return (
        <div className="w-80 bg-gray-900 border-l border-gray-800 flex flex-col h-full absolute right-0 top-0 z-50 shadow-xl transform transition-transform">
            {/* Header ... */}
            <div className="p-4 border-b border-gray-800 flex justify-between items-center">
                <h2 className="font-semibold text-white">In-call messages</h2>
                <button onClick={onClose} className="hover:bg-gray-800 p-1 rounded">
                    <X size={20} className="text-gray-400" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex flex-col ${msg.username === username ? 'items-end' : 'items-start'}`}>
                        <div className="flex items-baseline gap-2 mb-1">
                            <span className="text-sm font-semibold text-gray-300">{msg.username}</span>
                            <span className="text-xs text-gray-500">{msg.time}</span>
                        </div>
                        <div className={`px-4 py-2 rounded-lg max-w-[80%] ${msg.username === username
                            ? 'bg-blue-600 text-white rounded-br-none'
                            : 'bg-gray-800 text-gray-100 rounded-bl-none'
                            }`}>
                            {renderMessage(msg)}
                        </div>
                        {/* Status Indicator for own messages */}
                        {msg.username === username && (
                            <div className="text-[10px] text-gray-400 mt-1">
                                {msg.status === 'sending' && 'Sending...'}
                                {msg.status === 'sent' && 'Sent'}
                                {msg.status === 'error' && 'Failed'}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-800 bg-gray-900">
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleFileSelect}
                    accept="image/*,video/*,.pdf,.doc,.docx,.txt" // Suggest types
                />
                <div className="relative flex items-center bg-gray-800 rounded-full px-4 py-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Send a message..."
                        className="bg-transparent border-none focus:outline-none text-white flex-1 text-sm"
                    />
                    <button
                        type="button"
                        className="text-gray-400 hover:text-white mr-2"
                        title="Attach file"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <Paperclip size={18} />
                    </button>
                    <button
                        type="submit"
                        className="text-blue-500 hover:text-blue-400"
                        disabled={!newMessage.trim()}
                    >
                        <Send size={18} />
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ChatPanel;
