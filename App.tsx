import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import DashboardLayout, { TabType } from './components/DashboardLayout';
import DashboardOverview from './components/DashboardOverview';
import Budget from './components/Budget';
import Analytics from './components/Analytics';
import Profile from './components/Profile';
import { auth } from './firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';

type PageType = 'landing' | 'login' | 'register' | 'dashboard';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('landing');
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // Wait a small amount of time to allow updateProfile to finish if it's a new signup
        await currentUser.reload();
        setUser(auth.currentUser);
        setCurrentPage('dashboard');
      } else {
        setUser(null);
        if (currentPage === 'dashboard') {
          setCurrentPage('landing');
        }
      }
      setLoading(false);
    });

    const handleProfileUpdate = () => {
      if (auth.currentUser) {
        setUser({ ...auth.currentUser } as User);
      }
    };
    window.addEventListener('user-profile-updated', handleProfileUpdate);

    return () => {
      unsubscribe();
      window.removeEventListener('user-profile-updated', handleProfileUpdate);
    };
  }, [currentPage]);

  const handleNavigate = (page: PageType) => {
    setCurrentPage(page);
    if (page === 'dashboard') {
      setActiveTab('dashboard');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setCurrentPage('landing');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-aurum-bg flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-aurum-gray-light border-t-aurum-gold animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-aurum-bg text-aurum-ink font-sans">
      {currentPage === 'landing' && !user && (
        <LandingPage onNavigate={handleNavigate} />
      )}
      
      {(currentPage === 'login' || currentPage === 'register') && !user && (
        <AuthPage 
          initialMode={currentPage === 'login' ? 'login' : 'register'} 
          onNavigate={handleNavigate} 
        />
      )}
      
      {currentPage === 'dashboard' && user && (
        <DashboardLayout 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          onLogout={handleLogout}
        >
          {activeTab === 'dashboard' && <DashboardOverview user={user} />}
          {activeTab === 'budget' && <Budget user={user} />}
          {activeTab === 'analytics' && <Analytics user={user} />}
          {activeTab === 'profile' && <Profile onLogout={handleLogout} user={user} />}
        </DashboardLayout>
      )}
    </div>
  );
}
