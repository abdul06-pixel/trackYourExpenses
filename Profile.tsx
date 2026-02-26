import React, { useState } from 'react';
import { motion } from 'motion/react';
import { LogOut, Check, Bell, Sparkles, Shield, CreditCard } from 'lucide-react';
import { User } from 'firebase/auth';

interface ToggleProps {
  label: string;
  defaultChecked?: boolean;
}

function Toggle({ label, defaultChecked = false }: ToggleProps) {
  const [checked, setChecked] = useState(defaultChecked);

  return (
    <div className="flex items-center justify-between py-4 border-b border-aurum-gray-light last:border-0">
      <span className="font-medium text-aurum-ink">{label}</span>
      <button 
        onClick={() => setChecked(!checked)}
        className={`w-12 h-6 rounded-full transition-colors relative flex items-center px-1 ${checked ? 'bg-aurum-gold' : 'bg-aurum-gray-light'}`}
      >
        <motion.div 
          className="w-4 h-4 bg-white rounded-full shadow-sm"
          animate={{ x: checked ? 24 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
}

interface ProfileProps {
  onLogout: () => void;
  user: User;
}

export default function Profile({ onLogout, user }: ProfileProps) {
  const initial = user.displayName ? user.displayName.charAt(0).toUpperCase() : (user.email ? user.email.charAt(0).toUpperCase() : 'U');
  const displayName = user.displayName || 'User';
  const email = user.email || 'No email provided';
  const memberSince = user.metadata.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Recently';

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h2 className="font-serif text-3xl font-bold text-aurum-ink mb-2">Profile & Settings</h2>
        <p className="text-aurum-gray font-medium">Manage your account preferences and connected services</p>
      </div>

      {/* User Info Card */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-aurum-gray-light hover:shadow-md transition-shadow flex flex-col md:flex-row items-start md:items-center gap-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-aurum-gold/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        
        <div className="w-24 h-24 rounded-full bg-aurum-ink flex items-center justify-center shadow-lg shadow-aurum-ink/20 relative z-10 shrink-0">
          <span className="text-aurum-gold font-serif font-bold text-4xl">{initial}</span>
        </div>
        
        <div className="flex-1 relative z-10">
          <h3 className="font-serif text-2xl font-bold text-aurum-ink mb-1">{displayName}</h3>
          <p className="text-aurum-gray font-medium mb-4">{email}</p>
          <div className="flex items-center gap-2 text-sm font-medium text-aurum-gray bg-aurum-bg px-3 py-1.5 rounded-full w-fit">
            Member since {memberSince}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-1 gap-6 w-full md:w-auto relative z-10 md:border-l border-aurum-gray-light md:pl-8">
          <div>
            <div className="text-sm font-medium text-aurum-gray mb-1 flex items-center gap-2">
              <Shield size={16} /> Plan
            </div>
            <div className="font-semibold text-aurum-ink flex items-center gap-2">
              Pro Annual <Check size={16} className="text-aurum-gold" />
            </div>
          </div>
          <div>
            <div className="text-sm font-medium text-aurum-gray mb-1 flex items-center gap-2">
              <CreditCard size={16} /> Accounts
            </div>
            <div className="font-semibold text-aurum-ink">3 linked</div>
          </div>
          <div className="col-span-2 md:col-span-1">
            <div className="text-sm font-medium text-aurum-gray mb-1">Net Worth</div>
            <div className="font-serif text-2xl font-bold text-aurum-gold">$84,320</div>
          </div>
        </div>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Notifications */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-aurum-gray-light hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-aurum-bg flex items-center justify-center text-aurum-ink">
              <Bell size={20} />
            </div>
            <h3 className="font-semibold text-xl text-aurum-ink">Notifications</h3>
          </div>
          <div className="flex flex-col">
            <Toggle label="Budget Alerts" defaultChecked={true} />
            <Toggle label="Weekly Digest" defaultChecked={true} />
            <Toggle label="Unusual Activity" defaultChecked={true} />
            <Toggle label="Marketing Emails" defaultChecked={false} />
          </div>
        </div>

        {/* AI Features */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-aurum-gray-light hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-aurum-gold/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
          
          <div className="flex items-center gap-3 mb-6 relative z-10">
            <div className="w-10 h-10 rounded-xl bg-aurum-gold/10 flex items-center justify-center text-aurum-gold">
              <Sparkles size={20} />
            </div>
            <h3 className="font-semibold text-xl text-aurum-ink">AI Features</h3>
          </div>
          <div className="flex flex-col relative z-10">
            <Toggle label="AI Financial Insights" defaultChecked={true} />
            <Toggle label="Spending Predictions" defaultChecked={true} />
            <Toggle label="Auto-Categorization" defaultChecked={true} />
            <Toggle label="Tax Optimization Tips" defaultChecked={false} />
          </div>
        </div>
      </div>

      {/* Logout */}
      <div className="flex justify-center pt-8 pb-12">
        <button 
          onClick={onLogout}
          className="flex items-center gap-2 text-aurum-red font-medium hover:bg-aurum-red/10 px-6 py-3 rounded-xl transition-colors"
        >
          <LogOut size={20} />
          Logout from Aurum
        </button>
      </div>
    </div>
  );
}
