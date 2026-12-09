import React, { useEffect, useState } from 'react';
import Login from './Login';
import Register from './Register';
import Dashboard from './Dashboard';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home'); // 'home' | 'login' | 'register' | 'dashboard'
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('unishare-theme') || 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('unishare-theme', theme);
  }, [theme]);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('home');
  };

  // ইউজার লগইন না করে সরাসরি Dashboard-এ গেলে ডিফল্ট ডেটা দেখাবে
  const activeUser = user || { name: 'Aditi Chakraborty', studentId: '241-115-070' };

  return (
    <div className="min-h-screen flex flex-col bg-[#070b14] text-slate-50 selection:bg-purple-500/30">
      {/* Clean & Modern Sticky Navbar */}
      <nav className="glass-nav sticky top-0 z-50 px-4 sm:px-6 py-3.5 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
          
          {/* Brand Logo */}
          <div 
            onClick={() => setCurrentPage('home')} 
            className="flex items-center gap-3 cursor-pointer group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center font-extrabold text-white text-lg shadow-lg shadow-purple-500/25 group-hover:scale-105 transition-transform">
              U
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-white">
              Uni<span className="gradient-text">Share</span>
            </span>
          </div>

          {/* Nav Actions */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="theme-toggle"
              aria-label="Toggle light and dark appearance"
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? '☾ Dark' : '☀ Light'}
            </button>
            {user || currentPage === 'dashboard' ? (
              <>
                {/* User Mini Profile Pill (Desktop) */}
                <div className="hidden md:flex items-center gap-2.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center text-xs font-bold text-white">
                    {activeUser.name.charAt(0)}
                  </div>
                  <span className="text-xs font-medium text-slate-300">
                    {activeUser.studentId}
                  </span>
                </div>

                <button 
                  onClick={() => setCurrentPage('dashboard')}
                  className={`text-sm font-semibold px-3.5 py-2 rounded-xl transition cursor-pointer ${
                    currentPage === 'dashboard' 
                      ? 'text-white bg-white/10 border border-white/10' 
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  Dashboard
                </button>

                <button 
                  onClick={handleLogout}
                  className="bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 hover:text-red-300 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={() => setCurrentPage('home')}
                  className={`hidden sm:inline-block text-sm font-semibold px-3 py-2 transition cursor-pointer ${
                    currentPage === 'home' ? 'text-purple-400' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Home
                </button>
                <button 
                  onClick={() => setCurrentPage('login')}
                  className="text-sm font-semibold text-slate-200 hover:text-white px-4 py-2 rounded-xl hover:bg-white/5 transition cursor-pointer"
                >
                  Sign In
                </button>
                <button 
                  onClick={() => setCurrentPage('register')}
                  className="btn-primary text-white px-5 py-2.5 rounded-xl text-sm font-bold tracking-wide cursor-pointer shadow-lg shadow-purple-500/20"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow">
        {currentPage === 'home' && (
          <div className="relative overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-purple-600/15 rounded-full blur-[120px] pointer-events-none"></div>

            {/* Hero Section */}
            <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center relative z-10">
              <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-purple-500/10 border border-purple-500/25 text-purple-300 text-xs font-bold uppercase tracking-widest mb-8 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping"></span>
                Next-Gen Campus Resource Hub
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.15] text-white mb-6">
                Empower Your Academic Journey <br className="hidden md:block" />
                Through <span className="gradient-text">Smart Campus Sharing</span>
              </h1>

              <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
                Connect with fellow university students to borrow essential textbooks, Arduino microcontrollers, sensors, and engineering lab kits—zero cost, maximum collaboration.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap justify-center items-center gap-4 mb-20">
                <button 
                  onClick={() => setCurrentPage('dashboard')}
                  className="btn-primary text-white px-8 py-4 rounded-2xl font-bold text-base tracking-wide cursor-pointer flex items-center gap-2 shadow-xl shadow-purple-600/25"
                >
                  Explore Resources
                  <span>→</span>
                </button>
                <button 
                  onClick={() => setCurrentPage('register')}
                  className="glass-card hover:bg-white/10 hover:border-white/20 text-white px-8 py-4 rounded-2xl font-bold text-base transition cursor-pointer"
                >
                  Create Free Account
                </button>
              </div>

              {/* Glossy Feature Showcase Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left mb-16">
                <div className="glass-card p-8 rounded-3xl border border-blue-500/20 hover:border-blue-400/40 transition-all duration-300 group relative overflow-hidden">
                  <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition"></div>
                  <span className="inline-block text-xs font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full mb-4">
                    Campus Library
                  </span>
                  <h3 className="text-2xl font-bold text-white mb-3">
                    Academic Textbooks & Course Notes
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-6">
                    Stop spending thousands on single-semester books. Request core CSE, EEE, and BBA textbooks directly from seniors who already aced the course.
                  </p>
                  <button 
                    onClick={() => setCurrentPage('dashboard')}
                    className="text-blue-400 hover:text-blue-300 text-sm font-bold flex items-center gap-1.5 cursor-pointer group-hover:translate-x-1 transition-transform"
                  >
                    Browse Books <span>→</span>
                  </button>
                </div>

                <div className="glass-card p-8 rounded-3xl border border-purple-500/20 hover:border-purple-400/40 transition-all duration-300 group relative overflow-hidden">
                  <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition"></div>
                  <span className="inline-block text-xs font-bold uppercase tracking-wider text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full mb-4">
                    Lab Equipment
                  </span>
                  <h3 className="text-2xl font-bold text-white mb-3">
                    Hardware Kits, Sensors & Tools
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-6">
                    Need an Arduino Uno, Raspberry Pi, breadboard, or digital multimeter for your upcoming lab project? Borrow verified gear from campus peers in minutes.
                  </p>
                  <button 
                    onClick={() => setCurrentPage('dashboard')}
                    className="text-purple-400 hover:text-purple-300 text-sm font-bold flex items-center gap-1.5 cursor-pointer group-hover:translate-x-1 transition-transform"
                  >
                    Explore Lab Gear <span>→</span>
                  </button>
                </div>
              </div>

              {/* Impact Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="glass-card p-6 rounded-2xl border border-white/5 hover:border-white/15 transition">
                  <h4 className="text-3xl font-extrabold gradient-text">450+</h4>
                  <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mt-1">Textbooks Shared</p>
                </div>
                <div className="glass-card p-6 rounded-2xl border border-white/5 hover:border-white/15 transition">
                  <h4 className="text-3xl font-extrabold gradient-text">180+</h4>
                  <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mt-1">Lab Kits Available</p>
                </div>
                <div className="glass-card p-6 rounded-2xl border border-white/5 hover:border-white/15 transition">
                  <h4 className="text-3xl font-extrabold gradient-text">1,200+</h4>
                  <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mt-1">Verified Students</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {currentPage === 'login' && (
          <Login 
            onLoginSuccess={handleLoginSuccess} 
            onSwitchToRegister={() => setCurrentPage('register')} 
          />
        )}

        {currentPage === 'register' && (
          <Register 
            onRegisterSuccess={handleLoginSuccess} 
            onSwitchToLogin={() => setCurrentPage('login')} 
          />
        )}

        {currentPage === 'dashboard' && (
          <Dashboard user={activeUser} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-6 text-center text-slate-500 text-xs">
        © 2026 UniShare • Campus Book & Lab Equipment Sharing Platform
      </footer>
    </div>
  );
}