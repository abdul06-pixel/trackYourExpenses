import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
  onNavigate: (page: 'landing' | 'dashboard') => void;
}

export default function AuthPage({ initialMode = 'login', onNavigate }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
        onNavigate('dashboard');
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (userCredential.user) {
          await updateProfile(userCredential.user, {
            displayName: fullName
          });
          await userCredential.user.reload();
          window.dispatchEvent(new Event('user-profile-updated'));
        }
        onNavigate('dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-aurum-bg relative">
      <button 
        onClick={() => onNavigate('landing')}
        className="absolute top-8 left-8 flex items-center gap-2 text-aurum-gray hover:text-aurum-ink transition-colors font-medium"
      >
        <ArrowLeft size={20} /> Back
      </button>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="bg-white p-8 md:p-12 rounded-3xl shadow-xl shadow-aurum-ink/5 border border-aurum-gray-light w-full max-w-md relative overflow-hidden"
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-full bg-aurum-ink flex items-center justify-center mb-4">
            <span className="text-aurum-gold font-serif font-bold text-2xl">A</span>
          </div>
          <h2 className="font-serif text-2xl font-bold tracking-tight">Aurum</h2>
        </div>

        {/* Toggle Tabs */}
        <div className="flex bg-aurum-bg p-1 rounded-full mb-8 relative">
          <div className="flex-1 relative z-10">
            <button
              onClick={() => { setMode('login'); setError(''); }}
              className={`w-full py-2.5 text-sm font-medium rounded-full transition-colors ${mode === 'login' ? 'text-aurum-ink' : 'text-aurum-gray hover:text-aurum-ink'}`}
            >
              Login
            </button>
          </div>
          <div className="flex-1 relative z-10">
            <button
              onClick={() => { setMode('register'); setError(''); }}
              className={`w-full py-2.5 text-sm font-medium rounded-full transition-colors ${mode === 'register' ? 'text-aurum-ink' : 'text-aurum-gray hover:text-aurum-ink'}`}
            >
              Register
            </button>
          </div>
          {/* Active Tab Indicator */}
          <motion.div 
            className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-full shadow-sm"
            animate={{ left: mode === 'login' ? 4 : '50%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        </div>

        {error && (
          <div className="mb-6 p-3 bg-aurum-red/10 border border-aurum-red/20 rounded-xl text-aurum-red text-sm font-medium text-center">
            {error}
          </div>
        )}

        {/* Forms */}
        <div className="relative">
          <AnimatePresence mode="wait">
            {mode === 'login' ? (
              <motion.form 
                key="login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSubmit}
                className="flex flex-col gap-5"
              >
                <div>
                  <label className="block text-sm font-medium text-aurum-ink mb-1.5">Email</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-aurum-gray-light bg-aurum-bg focus:bg-white focus:outline-none focus:ring-2 focus:ring-aurum-gold/50 focus:border-aurum-gold transition-all"
                    placeholder="alex.morgan@email.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-aurum-ink mb-1.5">Password</label>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-aurum-gray-light bg-aurum-bg focus:bg-white focus:outline-none focus:ring-2 focus:ring-aurum-gold/50 focus:border-aurum-gold transition-all"
                    placeholder="••••••••"
                    required
                  />
                </div>
                <div className="flex items-center justify-between mt-1">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <div className="relative flex items-center justify-center">
                      <input type="checkbox" className="peer appearance-none w-5 h-5 border border-aurum-gray-light rounded bg-aurum-bg checked:bg-aurum-gold checked:border-aurum-gold transition-colors cursor-pointer" />
                      <svg className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-sm text-aurum-gray group-hover:text-aurum-ink transition-colors">Remember me</span>
                  </label>
                  <a href="#" className="text-sm text-aurum-gold hover:text-aurum-gold-hover font-medium transition-colors">Forgot password?</a>
                </div>
                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full bg-aurum-gold text-white py-3.5 rounded-xl font-medium mt-2 hover:bg-aurum-gold-hover transition-colors shadow-lg shadow-aurum-gold/20 disabled:opacity-70"
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>
              </motion.form>
            ) : (
              <motion.form 
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSubmit}
                className="flex flex-col gap-4"
              >
                <div>
                  <label className="block text-sm font-medium text-aurum-ink mb-1.5">Full Name</label>
                  <input 
                    type="text" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-aurum-gray-light bg-aurum-bg focus:bg-white focus:outline-none focus:ring-2 focus:ring-aurum-gold/50 focus:border-aurum-gold transition-all"
                    placeholder="Alex Morgan"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-aurum-ink mb-1.5">Email</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-aurum-gray-light bg-aurum-bg focus:bg-white focus:outline-none focus:ring-2 focus:ring-aurum-gold/50 focus:border-aurum-gold transition-all"
                    placeholder="alex@email.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-aurum-ink mb-1.5">Password</label>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-aurum-gray-light bg-aurum-bg focus:bg-white focus:outline-none focus:ring-2 focus:ring-aurum-gold/50 focus:border-aurum-gold transition-all"
                    placeholder="••••••••"
                    required
                    minLength={6}
                  />
                </div>
                <label className="flex items-start gap-3 mt-2 cursor-pointer group">
                  <div className="relative flex items-center justify-center mt-0.5">
                    <input type="checkbox" required className="peer appearance-none w-5 h-5 border border-aurum-gray-light rounded bg-aurum-bg checked:bg-aurum-gold checked:border-aurum-gold transition-colors cursor-pointer" />
                    <svg className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-sm text-aurum-gray group-hover:text-aurum-ink transition-colors leading-relaxed">
                    I accept the <a href="#" className="text-aurum-gold hover:underline">Terms & Conditions</a> and <a href="#" className="text-aurum-gold hover:underline">Privacy Policy</a>
                  </span>
                </label>
                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full bg-aurum-ink text-white py-3.5 rounded-xl font-medium mt-2 hover:bg-black transition-colors shadow-lg shadow-aurum-ink/20 disabled:opacity-70"
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
