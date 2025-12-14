import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import Home from './pages/Home';
import Room from './pages/Room';
import { Toaster } from 'react-hot-toast';

import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <Router>
      <SocketProvider>
        <div className="min-h-screen bg-gray-900 text-white font-sans">
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/room/:roomId" element={<Room />} />
            </Routes>
          </ErrorBoundary>
          <Toaster position="bottom-left" />
        </div>
      </SocketProvider>
    </Router>
  );
}

export default App;
