import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Sparkles } from 'lucide-react';
import { User } from 'firebase/auth';
import { useTransactions } from '../hooks/useTransactions';

const CATEGORY_COLORS: Record<string, string> = {
  'Food & Dining': '#c5a059',
  'Transportation': '#8e8e8e',
  'Utilities & Bills': '#e5e5e5',
  'Entertainment': '#1a1a1a',
  'Healthcare': '#2e7d32',
  'Shopping': '#b38f48',
  'Other': '#f4ecd8'
};

const scores = [
  { name: 'Savings Rate', score: 92, color: 'bg-aurum-green' },
  { name: 'Debt Ratio', score: 88, color: 'bg-aurum-gold' },
  { name: 'Emergency Fund', score: 78, color: 'bg-aurum-ink' },
  { name: 'Investment Mix', score: 70, color: 'bg-aurum-gray' },
];

interface AnalyticsProps {
  user: User;
}

export default function Analytics({ user }: AnalyticsProps) {
  const { transactions } = useTransactions(user.uid);

  const { data, totalSpent } = useMemo(() => {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const categoryTotals: Record<string, number> = {};
    let total = 0;

    transactions.forEach(tx => {
      if (tx.type === 'expense' && tx.date.startsWith(currentMonth)) {
        categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
        total += tx.amount;
      }
    });

    const chartData = Object.entries(categoryTotals)
      .map(([name, value]) => ({
        name,
        value,
        color: CATEGORY_COLORS[name] || '#8e8e8e'
      }))
      .sort((a, b) => b.value - a.value);

    return { data: chartData, totalSpent: total };
  }, [transactions]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-3xl font-bold text-aurum-ink">Analytics</h2>
        <div className="text-aurum-gray font-medium">
          {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending by Category */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-aurum-gray-light hover:shadow-md transition-shadow flex flex-col">
          <h3 className="font-semibold text-xl text-aurum-ink mb-6">Spending by Category</h3>
          
          {data.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-aurum-gray min-h-[300px]">
              No expenses recorded this month.
            </div>
          ) : (
            <>
              <div className="flex-1 flex flex-col items-center justify-center relative min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-sm font-medium text-aurum-gray mb-1">Total Spent</span>
                  <span className="font-serif text-3xl font-bold text-aurum-ink">
                    ${totalSpent.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>

              {/* Legend */}
              <div className="grid grid-cols-2 gap-4 mt-8">
                {data.map((item) => (
                  <div key={item.name} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-aurum-ink truncate">{item.name}</div>
                      <div className="text-xs text-aurum-gray font-medium">${item.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Financial Health Score */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-aurum-gray-light hover:shadow-md transition-shadow flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-aurum-gold/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          
          <div className="flex items-start justify-between mb-8 relative z-10">
            <div>
              <h3 className="font-semibold text-xl text-aurum-ink mb-1">Financial Health Score</h3>
              <div className="flex items-center gap-1.5 text-xs font-medium text-aurum-gold bg-aurum-gold/10 px-2.5 py-1 rounded-full w-fit">
                <Sparkles size={12} />
                Powered by AI
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center mb-10 relative z-10">
            <div className="relative flex items-center justify-center w-40 h-40">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="#f4ecd8" strokeWidth="8" />
                <motion.circle 
                  cx="50" cy="50" r="45" fill="none" stroke="#c5a059" strokeWidth="8"
                  strokeDasharray="283"
                  strokeDashoffset="283"
                  animate={{ strokeDashoffset: 283 - (283 * 82) / 100 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-serif text-5xl font-bold text-aurum-ink">82</span>
                <span className="text-xs font-medium text-aurum-gray uppercase tracking-wider mt-1">Out of 100</span>
              </div>
            </div>
            <div className="mt-4 text-lg font-medium text-aurum-green flex items-center gap-2">
              Status: Excellent 🎉
            </div>
          </div>

          <div className="space-y-5 relative z-10 mt-auto">
            {scores.map((item) => (
              <div key={item.name}>
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span className="text-aurum-ink">{item.name}</span>
                  <span className="text-aurum-gray">{item.score}/100</span>
                </div>
                <div className="h-2 w-full bg-aurum-bg rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${item.score}%` }}
                    transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                    className={`h-full rounded-full ${item.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
