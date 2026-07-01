import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0e0e10] text-[#f9f5f8] font-['Inter']">
      {/* TopNavBar */}
      <nav className="bg-[#0e0e10]/80 backdrop-blur-xl border-b border-white/5 shadow-[0_20px_40px_rgba(0,0,0,0.4)] sticky top-0 z-50 flex justify-between items-center w-full px-6 py-4">
        <div className="flex items-center gap-8">
          <span className="text-2xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 font-headline">AlgoArena</span>
          <div className="hidden md:flex gap-6 font-headline text-sm font-semibold tracking-tight">
            <Link to="/" className="text-white border-b-2 border-blue-500 pb-1">Home</Link>
            <Link to="/dashboard" className="text-gray-400 hover:text-white transition-colors">Dashboard</Link>
            <Link to="/challenge/join" className="text-gray-400 hover:text-white transition-colors">Battles</Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-[#adaaad] hover:text-white transition-colors text-sm font-semibold font-headline">Sign In</Link>
          <Link to="/register" className="velocity-gradient text-[#002c66] px-5 py-2 rounded-full font-headline font-bold text-sm glow-primary transition-all active:scale-95">
            Create Account
          </Link>
        </div>
      </nav>

      <main className="flex-grow overflow-hidden">
        {/* Hero Section */}
        <section className="relative px-6 py-20 lg:py-32 max-w-7xl mx-auto flex flex-col items-center text-center">
          <div className="absolute inset-0 -z-10 opacity-10 pointer-events-none select-none overflow-hidden font-mono text-[10px] leading-tight text-[#699cff]" style={{ maskImage: 'linear-gradient(to bottom, black, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black, transparent)' }}>
            <pre>{`function solve() {
  const n = parseInt(readline());
  const arr = readline().split(' ').map(Number);
  let dp = Array(n).fill(1);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (arr[i] > arr[j]) dp[i] = Math.max(dp[i], dp[j] + 1);
    }
  }
  console.log(Math.max(...dp));
}`}</pre>
          </div>

          <div className="mb-6 px-4 py-1.5 rounded-full border border-[#85adff]/20 bg-[#85adff]/5 inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#85adff] animate-pulse"></span>
            <span className="text-xs font-bold tracking-widest uppercase text-[#85adff]">Now Live</span>
          </div>

          <h1 className="font-headline text-5xl md:text-8xl font-black tracking-tight mb-8">
            Compete. <span className="text-transparent bg-clip-text velocity-gradient">Code.</span> Conquer.
          </h1>

          <p className="text-[#adaaad] text-lg md:text-xl max-w-2xl mb-12 leading-relaxed">
            Experience high-stakes programming. Challenge friends, climb the ranks, and dominate real-time coding battles on Codeforces problems.
          </p>

          <div className="flex flex-col sm:flex-row gap-6">
            <Link to="/register" className="velocity-gradient text-[#002c66] px-10 py-4 rounded-full font-headline font-bold text-lg glow-primary transition-all active:scale-95 flex items-center gap-2 shadow-lg shadow-[#85adff]/20">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
              Start Battle
            </Link>
            <a href="#how-it-works" className="glass-panel text-[#f9f5f8] px-10 py-4 rounded-full font-headline font-bold text-lg hover:bg-[#262528] transition-all active:scale-95 flex items-center gap-2">
              How it Works
            </a>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section id="how-it-works" className="py-24 bg-[#131315]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="mb-16">
              <h2 className="font-headline text-4xl font-bold mb-4">The Arena Arsenal</h2>
              <div className="h-1 w-24 velocity-gradient rounded-full"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Feature 1 */}
              <div className="md:col-span-8 glass-panel p-8 rounded-2xl flex flex-col justify-between overflow-hidden relative group">
                <div className="relative z-10">
                  <span className="material-symbols-outlined text-[#85adff] text-4xl mb-6">bolt</span>
                  <h3 className="text-2xl font-headline font-bold mb-3">Real-time battles</h3>
                  <p className="text-[#adaaad] max-w-md">Experience zero-latency code synchronization. Watch your opponent's progress in real-time as you race to solve the problem.</p>
                </div>
              </div>
              {/* Feature 2 */}
              <div className="md:col-span-4 bg-[#1f1f22] p-8 rounded-2xl flex flex-col border-t-2 border-[#a1faff]">
                <span className="material-symbols-outlined text-[#a1faff] text-4xl mb-6">integration_instructions</span>
                <h3 className="text-xl font-headline font-bold mb-3">Codeforces integration</h3>
                <p className="text-[#adaaad]">Access thousands of problems directly from Codeforces. Sync your rating and showcase your prowess.</p>
              </div>
              {/* Feature 3 */}
              <div className="md:col-span-4 bg-[#1f1f22] p-8 rounded-2xl flex flex-col">
                <span className="material-symbols-outlined text-[#c180ff] text-4xl mb-6">qr_code_2</span>
                <h3 className="text-xl font-headline font-bold mb-3">Invite via room code</h3>
                <p className="text-[#adaaad]">Start private rooms instantly. Just share a 6-digit code with friends and start your custom duel.</p>
              </div>
              {/* Feature 4 */}
              <div className="md:col-span-8 glass-panel p-8 rounded-2xl flex flex-col md:flex-row items-center gap-8 border-t-2 border-[#85adff]">
                <div className="flex-1">
                  <span className="material-symbols-outlined text-[#85adff] text-4xl mb-6">leaderboard</span>
                  <h3 className="text-2xl font-headline font-bold mb-3">Live leaderboard</h3>
                  <p className="text-[#adaaad]">Real-time rankings updated per submission. Track who's solving faster in your competitive battles.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Step Flow */}
        <section className="py-24 max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-headline text-4xl font-bold mb-4 italic">The Path to Glory</h2>
            <p className="text-[#adaaad]">Join a battle in seconds</p>
          </div>

          <div className="relative flex flex-col md:flex-row justify-between gap-12">
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#48474a] to-transparent -z-10"></div>

            {[
              { num: '01', title: 'Create', desc: 'Choose your difficulty and problem tags to spawn a new battle arena instantly.', active: true },
              { num: '02', title: 'Invite', desc: 'Share your unique arena code or battle link with friends and rivals across the globe.', active: false },
              { num: '03', title: 'Compete', desc: 'Solve the problem faster than your opponent to win points and rise in the global arena.', active: false },
            ].map(step => (
              <div key={step.num} className="flex-1 flex flex-col items-center text-center">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-8 relative ${step.active ? 'velocity-gradient' : 'bg-[#1f1f22] border border-[#48474a]'}`}>
                  <span className={`text-2xl font-black italic ${step.active ? 'text-[#002c66]' : 'text-[#f9f5f8]'}`}>{step.num}</span>
                  {step.active && <div className="absolute inset-0 rounded-full border border-[#85adff] animate-ping opacity-20"></div>}
                </div>
                <h3 className="text-xl font-headline font-bold mb-4 uppercase tracking-wider">{step.title}</h3>
                <p className="text-[#adaaad] text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <h2 className="font-headline text-3xl font-bold mb-4">Ready to Battle?</h2>
            <p className="text-[#adaaad] text-xl max-w-3xl mx-auto mb-8">
              Create an account today and challenge your friends to coding battles.
            </p>
            <Link to="/register" className="velocity-gradient text-[#002c66] px-10 py-4 rounded-full font-headline font-bold text-lg glow-primary transition-all active:scale-95 inline-flex items-center gap-2 shadow-lg shadow-[#85adff]/20">
              Start Coding Now
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 bg-black">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col gap-2">
            <span className="text-2xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 font-headline">AlgoArena</span>
            <p className="text-xs text-[#adaaad]">© {new Date().getFullYear()} AlgoArena. Forged for the elite.</p>
          </div>
          <div className="flex gap-8">
            <Link to="/" className="text-sm text-[#adaaad] hover:text-[#85adff] transition-colors">Home</Link>
            <a href="#how-it-works" className="text-sm text-[#adaaad] hover:text-[#85adff] transition-colors">How It Works</a>
            <Link to="/login" className="text-sm text-[#adaaad] hover:text-[#85adff] transition-colors">Sign In</Link>
            <Link to="/register" className="text-sm text-[#adaaad] hover:text-[#85adff] transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
