import { useEffect } from 'react';
import { io } from 'socket.io-client';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { Toaster } from 'sonner';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export default function Layout({ children }) {
  useEffect(() => {
    const socket = io(BACKEND_URL, {
      path: '/api/socket.io',
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      console.log('[socket] Connected:', socket.id);
    });

    socket.on('data_uploaded', (data) => {
      toast.success(`${data.message}`, {
        description: `Uploaded by ${data.uploadedBy}`,
      });
    });

    socket.on('analysis_ready', (data) => {
      toast.info('Analysis Complete', {
        description: `Analyzed by ${data.analyzedBy}`,
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <Sidebar />
      <Topbar />
      <main className="main-content">
        <div className="p-8">
          {children}
        </div>
      </main>
      <Toaster position="top-right" richColors />
    </div>
  );
}
