import React, { useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';

const VideoTile = ({ stream, isMuted, isVideoOn = true, username, isLocal = false }) => {
    const videoRef = useRef();

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream, isVideoOn]);

    return (
        <div className="relative bg-gray-800 rounded-lg overflow-hidden aspect-video border border-gray-700 shadow-lg group">
            {!isVideoOn ? (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                    <div className="h-20 w-20 rounded-full bg-gray-700 flex items-center justify-center text-3xl font-bold text-white uppercase">
                        {username?.[0] || '?'}
                    </div>
                </div>
            ) : (
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted={isLocal} // Always mute local video playback
                    className="w-full h-full object-cover transform scale-x-[-1]" // Mirror effect
                />
            )}

            <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-sm text-white flex items-center gap-2">
                {isMuted ? <MicOff size={14} className="text-red-500" /> : <Mic size={14} />}
                <span>{username} {isLocal && '(You)'}</span>
            </div>
        </div>
    );
};

export default VideoTile;
