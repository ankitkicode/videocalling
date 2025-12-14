import React, { useState } from 'react';
import { Video } from 'lucide-react';

const JoinModal = ({ onJoin }) => {
    const [name, setName] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (name.trim()) {
            onJoin(name.trim());
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100]">
            <div className="bg-gray-800 p-8 rounded-xl shadow-2xl max-w-md w-full border border-gray-700">
                <div className="flex flex-col items-center mb-6">
                    <div className="bg-blue-600 p-3 rounded-full mb-4">
                        <Video className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">Join Meeting</h2>
                    <p className="text-gray-400 mt-2">Enter your name to join the call</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your Name"
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                        autoFocus
                    />
                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition"
                        disabled={!name.trim()}
                    >
                        Join Now
                    </button>
                </form>
            </div>
        </div>
    );
};

export default JoinModal;
