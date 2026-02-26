import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BarChart3, BrainCircuit, Wallet } from 'lucide-react';

interface LandingPageProps {
  onNavigate: (page: 'login' | 'register') => void;
}

export default function LandingPage({ onNavigate }: LandingPageProps) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-aurum-ink flex items-center justify-center">
            <span className="text-aurum-gold font-serif font-bold text-lg">A</span>
          </div>
          <span className="font-serif font-bold text-2xl tracking-tight">Aurum</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => onNavigate('login')}
            className="text-sm font-medium hover:text-aurum-gold transition-colors"
          >
            Login
          </button>
          <button 
            onClick={() => onNavigate('register')}
            className="text-sm font-medium bg-aurum-ink text-white px-5 py-2.5 rounded-full hover:bg-black transition-colors"
          >
            Sign Up
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 pt-20 pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto"
        >
          <h1 className="font-serif text-5xl md:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
            Track Smarter.<br />
            <span className="text-aurum-gold">Save Better.</span><br />
            Build Wealth.
          </h1>
          <p className="text-lg md:text-xl text-aurum-gray mb-10 max-w-2xl mx-auto font-light">
            Experience the future of personal finance. AI-powered tracking, elegant insights, and effortless budgeting designed for the modern wealth builder.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={() => onNavigate('register')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-aurum-gold text-white px-8 py-4 rounded-full font-medium hover:bg-aurum-gold-hover transition-all shadow-lg shadow-aurum-gold/20"
            >
              Get Started <ArrowRight size={18} />
            </button>
            <button 
              onClick={() => onNavigate('login')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 border border-aurum-gray-light bg-white text-aurum-ink px-8 py-4 rounded-full font-medium hover:border-aurum-gold hover:text-aurum-gold transition-all"
            >
              Try Demo
            </button>
          </div>
        </motion.div>

        {/* Mockup Preview */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-24 w-full max-w-5xl mx-auto relative"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-aurum-bg z-10 h-full w-full pointer-events-none" />
          <div className="bg-white rounded-t-3xl shadow-2xl border border-aurum-gray-light overflow-hidden aspect-[16/9] md:aspect-[21/9] relative">
            {/* Mockup Header */}
            <div className="h-16 border-b border-aurum-gray-light flex items-center px-6 justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-aurum-ink flex items-center justify-center">
                  <span className="text-aurum-gold font-serif font-bold text-xs">A</span>
                </div>
                <div className="h-4 w-24 bg-aurum-gray-light rounded" />
              </div>
              <div className="flex gap-4">
                <div className="h-4 w-16 bg-aurum-gray-light rounded" />
                <div className="h-4 w-16 bg-aurum-gray-light rounded" />
                <div className="h-4 w-16 bg-aurum-gray-light rounded" />
              </div>
            </div>
            {/* Mockup Body */}
            <div className="p-8 grid grid-cols-4 gap-6">
              <div className="col-span-4 flex justify-between items-end mb-4">
                <div>
                  <div className="h-4 w-32 bg-aurum-gray-light rounded mb-2" />
                  <div className="h-8 w-48 bg-aurum-ink/10 rounded" />
                </div>
                <div className="h-10 w-32 bg-aurum-gold/20 rounded-full" />
              </div>
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-24 bg-aurum-bg rounded-2xl border border-aurum-gray-light p-4 flex flex-col justify-between">
                  <div className="h-3 w-16 bg-aurum-gray-light rounded" />
                  <div className="h-6 w-24 bg-aurum-ink/20 rounded" />
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Features */}
        <div className="mt-32 max-w-6xl mx-auto px-4 w-full">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-aurum-gray-light text-left hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-aurum-gold-light flex items-center justify-center mb-6 text-aurum-gold">
                <Wallet size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-3">Smart Budgeting</h3>
              <p className="text-aurum-gray leading-relaxed">Set dynamic limits that adapt to your lifestyle. Stay on track effortlessly with intuitive visual progress.</p>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-aurum-gray-light text-left hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-aurum-gold-light flex items-center justify-center mb-6 text-aurum-gold">
                <BrainCircuit size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-3">AI Financial Insights</h3>
              <p className="text-aurum-gray leading-relaxed">Receive personalized recommendations and spending predictions powered by advanced machine learning.</p>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-aurum-gray-light text-left hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-aurum-gold-light flex items-center justify-center mb-6 text-aurum-gold">
                <BarChart3 size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-3">Real-Time Tracking</h3>
              <p className="text-aurum-gray leading-relaxed">Monitor your net worth and cash flow in real-time with beautiful, interactive analytics.</p>
            </div>
          </div>
        </div>

        {/* Testimonials */}
        <div className="mt-32 max-w-5xl mx-auto px-4 w-full">
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-12 text-center">Trusted by Wealth Builders</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-aurum-gray-light text-left">
              <div className="flex gap-1 text-aurum-gold mb-4">
                {/* Stars */}
                {[1,2,3,4,5].map(i => <svg key={i} className="w-5 h-5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>)}
              </div>
              <p className="text-lg mb-6 leading-relaxed">"Aurum completely changed how I view my finances. The AI insights caught subscriptions I forgot about and helped me optimize my savings rate."</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-aurum-gray-light flex items-center justify-center font-medium">S</div>
                <div>
                  <div className="font-medium">Sarah Jenkins</div>
                  <div className="text-sm text-aurum-gray">Product Designer</div>
                </div>
              </div>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-aurum-gray-light text-left">
              <div className="flex gap-1 text-aurum-gold mb-4">
                {[1,2,3,4,5].map(i => <svg key={i} className="w-5 h-5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>)}
              </div>
              <p className="text-lg mb-6 leading-relaxed">"The cleanest financial dashboard I've ever used. It feels like a premium wealth management tool, but it's incredibly simple to use daily."</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-aurum-gray-light flex items-center justify-center font-medium">M</div>
                <div>
                  <div className="font-medium">Michael Chen</div>
                  <div className="text-sm text-aurum-gray">Software Engineer</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-aurum-gray-light py-8 px-8 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-aurum-ink flex items-center justify-center">
              <span className="text-aurum-gold font-serif font-bold text-xs">A</span>
            </div>
            <span className="font-serif font-bold text-lg">Aurum</span>
          </div>
          <div className="flex gap-6 text-sm text-aurum-gray">
            <a href="#" className="hover:text-aurum-ink transition-colors">Privacy</a>
            <a href="#" className="hover:text-aurum-ink transition-colors">Terms</a>
            <a href="#" className="hover:text-aurum-ink transition-colors">Contact</a>
          </div>
          <div className="text-sm text-aurum-gray">
            © {new Date().getFullYear()} Aurum Finance.
          </div>
        </div>
      </footer>
    </div>
  );
}
