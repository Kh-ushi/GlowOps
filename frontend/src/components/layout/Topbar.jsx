import { useLocation } from 'react-router-dom';

const pageTitles = {
  '/': 'Dashboard',
  '/upload': 'Data Upload',
  '/analysis': 'Analysis',
};

export default function Topbar() {
  const location = useLocation();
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
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-sm bg-slate-200 flex items-center justify-center">
            <span className="text-xs font-semibold text-slate-600">OP</span>
          </div>
        </div>
      </div>
    </header>
  );
}
