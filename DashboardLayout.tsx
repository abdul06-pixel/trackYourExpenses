import React from 'react';
import { motion } from 'motion/react';
import { LogOut, LayoutDashboard, Wallet, PieChart, User } from 'lucide-react';

export type TabType = 'dashboard' | 'budget' | 'analytics' | 'profile';

interface DashboardLayoutProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export default function DashboardLayout({ activeTab, onTabChange, onLogout, children }: DashboardLayoutProps) {
  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'budget', label: 'Budget', icon: <Wallet size={20} /> },
    { id: 'analytics', label: 'Analytics', icon: <PieChart size={20} /> },
    { id: 'profile', label: 'Profile', icon: <User size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-aurum-bg flex flex-col font-sans pb-20 md:pb-0">
      {/* Top Navigation Bar */}
      <nav className="bg-white border-b border-aurum-gray-light sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Left: Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onTabChange('dashboard')}>
            <div className="w-10 h-10 rounded-full bg-aurum-ink flex items-center justify-center shadow-sm">
              <span className="text-aurum-gold font-serif font-bold text-xl">A</span>
            </div>
            <span className="font-serif font-bold text-2xl tracking-tight text-aurum-ink">Aurum</span>
          </div>

          {/* Right: Navigation Links */}
          <div className="flex items-center gap-8">
            <div className="hidden md:flex items-center gap-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`text-sm font-medium transition-colors relative py-2 ${
                    activeTab === tab.id ? 'text-aurum-gold' : 'text-aurum-gray hover:text-aurum-ink'
                  }`}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-aurum-gold rounded-t-full"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                </button>
              ))}
            </div>
            
            <div className="w-px h-6 bg-aurum-gray-light hidden md:block" />
            
            <button 
              onClick={onLogout}
              className="flex items-center gap-2 text-sm font-medium text-aurum-gray hover:text-aurum-red transition-colors"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-aurum-gray-light z-50 px-6 py-3 safe-area-pb">
        <div className="flex items-center justify-between max-w-md mx-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center gap-1 transition-colors ${
                activeTab === tab.id ? 'text-aurum-gold' : 'text-aurum-gray hover:text-aurum-ink'
              }`}
            >
              {tab.icon}
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
