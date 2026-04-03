import { NavLink } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { LayoutDashboard, Upload, BarChart3 } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'viewer'] },
  { to: '/upload', label: 'Data Upload', icon: Upload, roles: ['admin'] },
  { to: '/analysis', label: 'Analysis', icon: BarChart3, roles: ['admin'] },
];

export default function Sidebar() {
  const { user } = useAuth();
  const userRole = user?.role || 'viewer';

  return (
    <aside className="sidebar" data-testid="sidebar">
      <div className="px-6 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-sm bg-[#0F5B5D] flex items-center justify-center">
            <span className="text-white text-sm font-bold font-mono">G</span>
          </div>
          <div>
            <h1 className="text-white text-sm font-semibold tracking-tight" style={{ fontFamily: 'Manrope, sans-serif' }}>
              GlowOps
            </h1>
            <p className="text-[#636871] text-[10px] tracking-[0.15em] uppercase">
              Workflow Platform
            </p>
          </div>
        </div>
      </div>

      <nav className="flex flex-col mt-4 px-2" data-testid="sidebar-nav">
        {navItems.filter((item) => item.roles.includes(userRole)).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            data-testid={`nav-${label.toLowerCase().replace(/\s/g, '-')}`}
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto px-6 py-4 border-t border-white/10">
        <p className="text-[10px] tracking-[0.15em] uppercase text-[#636871]">
          Internal Use Only
        </p>
      </div>
    </aside>
  );
}
