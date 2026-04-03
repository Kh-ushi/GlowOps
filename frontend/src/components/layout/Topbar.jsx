import { useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogOut, User } from 'lucide-react';

const pageTitles = {
  '/': 'Dashboard',
  '/upload': 'Data Upload',
  '/analysis': 'Analysis',
};

export default function Topbar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const pageTitle = pageTitles[location.pathname] || 'Dashboard';

  return (
    <header className="topbar" data-testid="topbar">
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-4">
          <span
            className="text-[10px] tracking-[0.2em] uppercase font-semibold text-[#636871]"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            GlowOps Internal Workflow Dashboard
          </span>
          <span className="text-slate-300">/</span>
          <span
            className="text-sm font-medium text-slate-800"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            {pageTitle}
          </span>
        </div>

        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex items-center gap-2.5 hover:bg-slate-50 px-2 py-1.5 rounded-sm transition-colors"
                data-testid="user-menu-trigger"
              >
                <Badge
                  variant="outline"
                  className={`rounded-sm text-[10px] border-slate-200 ${
                    user.role === 'admin' ? 'text-[#0F5B5D] bg-[#E0F2F2]' : 'text-slate-600'
                  }`}
                >
                  {user.role}
                </Badge>
                <div className="w-7 h-7 rounded-sm bg-[#0F5B5D] flex items-center justify-center">
                  <span className="text-[10px] font-bold text-white uppercase">
                    {user.name ? user.name.slice(0, 2) : user.email.slice(0, 2)}
                  </span>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 rounded-sm">
              <DropdownMenuLabel className="font-normal">
                <p className="text-sm font-medium text-slate-800">{user.name || 'User'}</p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={logout}
                className="text-[#D93838] focus:text-[#D93838] cursor-pointer"
                data-testid="logout-button"
              >
                <LogOut size={14} />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}
