import { create } from 'zustand';

const useStore = create((set) => ({
    stream: null,
    setStream: (stream) => set({ stream }),

    peers: {}, // { peerId: { stream, username } }
    addPeer: (peerId, stream, username) => set((state) => ({
        peers: {
            ...state.peers,
            [peerId]: {
                stream,
                username: username || state.peers[peerId]?.username || 'Guest', // Preserve existing username if just updating stream
                isAudioOn: true,
                isVideoOn: true
            }
        }
    })),
    setPeerUsername: (peerId, username) => set((state) => ({
        peers: {
            ...state.peers,
            [peerId]: {
                ...state.peers[peerId],
                username
            }
        }
    })),
    updatePeerMedia: (peerId, type, value) => set((state) => ({
        peers: {
            ...state.peers,
            [peerId]: {
                ...state.peers[peerId],
                [type === 'audio' ? 'isAudioOn' : 'isVideoOn']: value
            }
        }
    })),
    removePeer: (peerId) => set((state) => {
        const newPeers = { ...state.peers };
        delete newPeers[peerId];
        return { peers: newPeers };
    }),

    isVideoOn: true,
    toggleVideo: () => set((state) => ({ isVideoOn: !state.isVideoOn })),

    isAudioOn: true,
    toggleAudio: () => set((state) => ({ isAudioOn: !state.isAudioOn })),

    isScreenSharing: false,
    setScreenSharing: (isScreenSharing) => set({ isScreenSharing }),

    unreadMessages: 0,
    setUnreadMessages: (count) => set({ unreadMessages: count }),
    incrementUnreadMessages: () => set((state) => ({ unreadMessages: state.unreadMessages + 1 })),
}));

export default useStore;
