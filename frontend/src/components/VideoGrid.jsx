import React from 'react';
import VideoTile from './VideoTile';
import useStore from '../store/useStore';

const VideoGrid = ({ localStream, localUsername }) => {
    const { peers, isAudioOn } = useStore();

    return (
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-fr">
            {/* Local Video */}
            <VideoTile
                stream={localStream}
                isMuted={!isAudioOn}
                isVideoOn={useStore(state => state.isVideoOn)}
                username={localUsername}
                isLocal={true}
            />

            {/* Remote Videos */}
            {Object.entries(peers).map(([peerId, { stream, username, isAudioOn, isVideoOn }]) => (
                <VideoTile
                    key={peerId}
                    stream={stream}
                    isMuted={!isAudioOn}
                    isVideoOn={isVideoOn}
                    username={username || 'Guest'}
                />
            ))}
        </div>
    );
};

export default VideoGrid;
