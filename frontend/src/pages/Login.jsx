import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from '../lib/toast-context.jsx';
import { apiUrl } from '../lib/api.js';

export default function Login() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed');

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      showToast('Login successful! Redirecting...', 'success');
      navigate('/dashboard');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed';
      setError(errorMessage);
      showToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#0e0e10] text-[#f9f5f8] min-h-screen flex flex-col relative overflow-hidden">
      {/* Background Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#85adff]/10 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#c180ff]/10 blur-[120px] rounded-full"></div>

      <main className="flex-grow flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-[480px]">
          {/* Brand Identity */}
          <div className="text-center mb-8">
            <Link to="/">
              <h1 className="text-4xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 font-headline mb-2">
                AlgoArena
              </h1>
            </Link>
            <p className="text-[#adaaad] text-sm font-medium tracking-wide uppercase">Enter the Synthetic Arena</p>
          </div>

          {/* Auth Card */}
          <div className="glass-panel rounded-2xl p-8 shadow-[0_20px_40px_rgba(0,0,0,0.4)]">
            {/* Toggle Switch */}
            <div className="flex bg-black p-1 rounded-full mb-8">
              <Link to="/register" className="flex-1 py-2 px-4 rounded-full text-sm font-semibold text-[#adaaad] hover:text-white transition-all text-center">
                Signup
              </Link>
              <button className="flex-1 py-2 px-4 rounded-full text-sm font-semibold velocity-gradient text-[#002c66]">
                Login
              </button>
            </div>

            {error && (
              <div className="bg-[#9f0519]/20 border border-[#ff716c]/30 text-[#ff716c] px-4 py-3 rounded-xl mb-4 text-sm">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div className="relative floating-label-input">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-[#767577] text-xl">alternate_email</span>
                </div>
                <input
                  id="email" name="email" type="email" required
                  value={formData.email} onChange={handleChange}
                  className="block w-full pl-12 pr-4 py-4 bg-black border-none rounded-2xl text-[#f9f5f8] focus:ring-1 focus:ring-[#85adff] placeholder-transparent transition-all"
                  placeholder=" "
                />
                <label htmlFor="email" className="absolute left-12 top-4 text-[#adaaad] transition-all pointer-events-none">Email Address</label>
              </div>

              {/* Password */}
              <div className="relative floating-label-input">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-[#767577] text-xl">lock</span>
                </div>
                <input
                  id="password" name="password" type={showPassword ? 'text' : 'password'} required
                  value={formData.password} onChange={handleChange}
                  className="block w-full pl-12 pr-12 py-4 bg-black border-none rounded-2xl text-[#f9f5f8] focus:ring-1 focus:ring-[#85adff] placeholder-transparent transition-all"
                  placeholder=" "
                />
                <label htmlFor="password" className="absolute left-12 top-4 text-[#adaaad] transition-all pointer-events-none">Password</label>
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                  <span
                    className="material-symbols-outlined text-[#767577] cursor-pointer hover:text-[#f9f5f8]"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </div>
              </div>

              {/* CTA Button */}
              <button
                type="submit" disabled={loading}
                className="w-full py-4 px-6 rounded-2xl velocity-gradient text-[#002c66] font-bold tracking-wider uppercase shadow-[0_0_20px_rgba(133,173,255,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Signing In...' : 'Enter Arena'}
                {!loading && <span className="material-symbols-outlined">bolt</span>}
              </button>
            </form>
          </div>

          {/* Secondary Action */}
          <p className="mt-8 text-center text-[#adaaad] text-sm">
            New to the arena?{' '}
            <Link to="/register" className="text-[#85adff] font-semibold hover:underline">Create your account</Link>
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-6 flex justify-between items-center text-[10px] text-[#767577] uppercase tracking-[0.2em] font-bold">
        <span>© {new Date().getFullYear()} ALGOARENA CORE</span>
        <div className="flex gap-6">
          <span>System Status: Optimal</span>
        </div>
      </footer>
    </div>
  );
}
