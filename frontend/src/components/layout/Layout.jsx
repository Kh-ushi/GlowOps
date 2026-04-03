import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { Toaster } from 'sonner';

export default function Layout({ children }) {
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
