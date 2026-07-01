import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from '../lib/toast-context.jsx';
import { apiUrl } from '../lib/api.js';

export default function Register() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({ email: '', password: '', codeforcesHandle: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const getPasswordStrength = () => {
    const len = formData.password.length;
    if (len === 0) return { level: 0, label: 'Enter password', color: '' };
    if (len < 6) return { level: 1, label: 'Weak', color: 'text-[#ff716c]' };
    if (len < 10) return { level: 2, label: 'Medium Velocity', color: 'text-[#c180ff]' };
    return { level: 3, label: 'Strong', color: 'text-[#a1faff]' };
  };

  const strength = getPasswordStrength();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(apiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Registration failed');

      showToast('Account created successfully! Redirecting to login...', 'success');
      navigate('/login');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Registration failed';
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
              <button className="flex-1 py-2 px-4 rounded-full text-sm font-semibold velocity-gradient text-[#002c66]">
                Signup
              </button>
              <Link to="/login" className="flex-1 py-2 px-4 rounded-full text-sm font-semibold text-[#adaaad] hover:text-white transition-all text-center">
                Login
              </Link>
            </div>

            {error && (
              <div className="bg-[#9f0519]/20 border border-[#ff716c]/30 text-[#ff716c] px-4 py-3 rounded-xl mb-4 text-sm">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Codeforces Handle */}
              <div className="relative floating-label-input">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-[#767577] text-xl">terminal</span>
                </div>
                <input
                  id="codeforcesHandle" name="codeforcesHandle" type="text" required
                  value={formData.codeforcesHandle} onChange={handleChange}
                  className="block w-full pl-12 pr-4 py-4 bg-black border-none rounded-2xl text-[#f9f5f8] focus:ring-1 focus:ring-[#85adff] placeholder-transparent transition-all"
                  placeholder=" "
                />
                <label htmlFor="codeforcesHandle" className="absolute left-12 top-4 text-[#adaaad] transition-all pointer-events-none">Codeforces Handle</label>
              </div>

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

              {/* Password Strength */}
              {formData.password.length > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-[#adaaad]">Security Level</span>
                    <span className={strength.color}>{strength.label}</span>
                  </div>
                  <div className="flex gap-1.5 h-1">
                    {[1, 2, 3].map(i => (
                      <div key={i} className={`flex-1 rounded-full ${i <= strength.level ? 'velocity-gradient' : 'bg-[#262528]'}`}></div>
                    ))}
                  </div>
                </div>
              )}

              {/* CTA Button */}
              <button
                type="submit" disabled={loading}
                className="w-full py-4 px-6 rounded-2xl velocity-gradient text-[#002c66] font-bold tracking-wider uppercase shadow-[0_0_20px_rgba(133,173,255,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Creating Account...' : 'Initialize Battle'}
                {!loading && <span className="material-symbols-outlined">bolt</span>}
              </button>
            </form>
          </div>

          {/* Secondary Action */}
          <p className="mt-8 text-center text-[#adaaad] text-sm">
            Already part of the arena?{' '}
            <Link to="/login" className="text-[#85adff] font-semibold hover:underline">Log in to your vault</Link>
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
