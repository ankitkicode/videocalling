import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Video } from 'lucide-react';

const Home = () => {
    const [meetingCode, setMeetingCode] = useState('');
    const [username, setUsername] = useState('');
    const navigate = useNavigate();

    const createMeeting = async () => {
        try {
            if (!username) return alert('Please enter a username');
            const res = await axios.post('http://localhost:5001/api/rooms/create');
            if (res.data.success) {
                // Navigate ONLY with roomId. Username will be asked in Room if missing, 
                // OR we can pass it in state if available, but usually cleaner URL is better.
                // If we want to "preserve" the creator's name without URL param, we can use state.
                navigate(`/room/${res.data.roomId}`, { state: { username } });
            }
        } catch (err) {
            console.error(err);
            alert('Failed to create meeting');
        }
    };

    const joinMeeting = async (e) => {
        e.preventDefault();
        if (!username || !meetingCode) return alert('Enter username and meeting code');

        try {
            const res = await axios.get(`http://localhost:5001/api/rooms/${meetingCode}`);
            if (res.data.valid) {
                navigate(`/room/${meetingCode}`, { state: { username: username || undefined } }); // Pass username in state if exists
            }
        } catch (err) {
            console.error(err);
            alert('Invalid room or server error');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-gray-800 p-8 rounded-xl shadow-2xl">
                <div className="flex items-center justify-center mb-8">
                    <div className="bg-blue-600 p-3 rounded-full">
                        <Video className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold ml-4">G-Meet Clone</h1>
                </div>

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium mb-2">Display Name</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full bg-gray-700 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter your name"
                        />
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={createMeeting}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold transition"
                        >
                            New Meeting
                        </button>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-600"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-gray-800 text-gray-400">Or join with code</span>
                        </div>
                    </div>

                    <form onSubmit={joinMeeting} className="flex gap-2">
                        <input
                            type="text"
                            value={meetingCode}
                            onChange={(e) => setMeetingCode(e.target.value)}
                            className="flex-1 bg-gray-700 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter code"
                        />
                        <button
                            type="submit"
                            className="px-6 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition"
                        >
                            Join
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Home;
