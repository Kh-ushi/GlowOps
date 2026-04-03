import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, LogIn, UserPlus } from 'lucide-react';

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        if (!name.trim()) { setError('Name is required'); setSubmitting(false); return; }
        await register(email, password, name);
      }
      navigate('/');
    } catch (err) {
      const detail = err.response?.data?.message;
      setError(typeof detail === 'string' ? detail : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-4" data-testid="login-page">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="flex items-center gap-3 mb-10">
          <div className="w-9 h-9 rounded-sm bg-[#0F5B5D] flex items-center justify-center">
            <span className="text-white text-sm font-bold font-mono">G</span>
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              GlowOps
            </h1>
            <p className="text-[10px] tracking-[0.15em] uppercase text-slate-500">Internal Workflow Dashboard</p>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white border border-slate-200 rounded-sm p-6">
          <h2 className="text-lg font-medium text-slate-800 mb-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            {mode === 'login' ? 'Enter your credentials to access the dashboard' : 'Register for a viewer account'}
          </p>

          {error && (
            <div className="mb-4 p-3 bg-[#FCECEC] border border-red-200 rounded-sm text-sm text-[#D93838]" data-testid="auth-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="text-[10px] tracking-[0.15em] uppercase font-semibold text-slate-500 block mb-1.5">Name</label>
                <Input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-sm border-slate-200 focus:ring-2 focus:ring-[#0F5B5D]/20 focus:border-[#0F5B5D]"
                  placeholder="Your name"
                  data-testid="register-name-input"
                />
              </div>
            )}
            <div>
              <label className="text-[10px] tracking-[0.15em] uppercase font-semibold text-slate-500 block mb-1.5">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-sm border-slate-200 focus:ring-2 focus:ring-[#0F5B5D]/20 focus:border-[#0F5B5D]"
                placeholder="you@company.com"
                required
                data-testid="login-email-input"
              />
            </div>
            <div>
              <label className="text-[10px] tracking-[0.15em] uppercase font-semibold text-slate-500 block mb-1.5">Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-sm border-slate-200 focus:ring-2 focus:ring-[#0F5B5D]/20 focus:border-[#0F5B5D]"
                placeholder="Min 6 characters"
                required
                data-testid="login-password-input"
              />
            </div>
            <Button
              type="submit"
              disabled={submitting}
              className="w-full rounded-sm bg-[#0F5B5D] hover:bg-[#0C4A4C] text-white h-10"
              data-testid="login-submit-button"
            >
              {submitting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : mode === 'login' ? (
                <><LogIn size={16} /> Sign In</>
              ) : (
                <><UserPlus size={16} /> Create Account</>
              )}
            </Button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              className="text-xs text-[#0F5B5D] hover:underline"
              data-testid="toggle-auth-mode"
            >
              {mode === 'login' ? 'Need an account? Register' : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>

        <p className="text-[10px] text-slate-400 text-center mt-6 tracking-wide uppercase">
          Internal Use Only
        </p>
      </div>
    </div>
  );
}
