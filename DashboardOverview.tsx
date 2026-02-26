import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Building2, TrendingUp, TrendingDown, Wallet, PiggyBank, Target, AlertTriangle, Lightbulb, X, Calendar as CalendarIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { User } from 'firebase/auth';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useTransactions } from '../hooks/useTransactions';

interface DashboardOverviewProps {
  user: User;
}

export default function DashboardOverview({ user }: DashboardOverviewProps) {
  const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const firstName = user.displayName ? user.displayName.split(' ')[0] : 'User';

  const { transactions } = useTransactions(user.uid);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food & Dining');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const stats = useMemo(() => {
    const currentMonthStr = new Date().toISOString().slice(0, 7);
    const lastMonthDate = new Date();
    lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);
    const lastMonthStr = lastMonthDate.toISOString().slice(0, 7);

    let currentIncome = 0;
    let currentSpend = 0;
    let lastIncome = 0;
    let lastSpend = 0;
    let netWorth = 0;

    transactions.forEach(tx => {
      const txMonth = tx.date.slice(0, 7);
      if (tx.type === 'income') {
        netWorth += tx.amount;
        if (txMonth === currentMonthStr) currentIncome += tx.amount;
        if (txMonth === lastMonthStr) lastIncome += tx.amount;
      } else {
        netWorth -= tx.amount;
        if (txMonth === currentMonthStr) currentSpend += tx.amount;
        if (txMonth === lastMonthStr) lastSpend += tx.amount;
      }
    });

    const incomeChange = lastIncome === 0 ? (currentIncome > 0 ? 100 : 0) : ((currentIncome - lastIncome) / lastIncome) * 100;
    const spendChange = lastSpend === 0 ? (currentSpend > 0 ? 100 : 0) : ((currentSpend - lastSpend) / lastSpend) * 100;
    
    const currentSavingsRate = currentIncome === 0 ? 0 : ((currentIncome - currentSpend) / currentIncome) * 100;
    const lastSavingsRate = lastIncome === 0 ? 0 : ((lastIncome - lastSpend) / lastIncome) * 100;
    const savingsRateChange = currentSavingsRate - lastSavingsRate;

    return {
      netWorth,
      currentIncome,
      currentSpend,
      currentSavingsRate,
      incomeChange,
      spendChange,
      savingsRateChange
    };
  }, [transactions]);

  const cashFlowData = useMemo(() => {
    const cashFlowMap = new Map();
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthStr = d.toISOString().slice(0, 7);
      const monthName = d.toLocaleDateString('en-US', { month: 'short' });
      cashFlowMap.set(monthStr, { name: monthName, Income: 0, Expenses: 0 });
    }

    transactions.forEach(tx => {
      const txMonth = tx.date.slice(0, 7);
      if (cashFlowMap.has(txMonth)) {
        const data = cashFlowMap.get(txMonth);
        if (tx.type === 'income') data.Income += tx.amount;
        else data.Expenses += tx.amount;
      }
    });

    return Array.from(cashFlowMap.values());
  }, [transactions]);

  const recentTransactions = transactions.slice(0, 5);

  const handleAddTransaction = async () => {
    if (!amount || isNaN(Number(amount))) return;
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'transactions'), {
        userId: user.uid,
        amount: parseFloat(amount),
        category,
        date,
        description: description || category,
        type: txType,
        createdAt: Date.now()
      });
      setIsModalOpen(false);
      setAmount('');
      setDescription('');
    } catch (error) {
      console.error("Error adding transaction:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const expenseCategories = ['Food & Dining', 'Transportation', 'Utilities & Bills', 'Entertainment', 'Healthcare', 'Shopping', 'Other'];
  const incomeCategories = ['Salary', 'Investments', 'Freelance', 'Other'];

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-aurum-ink mb-2">
            Good morning, {firstName} ✨
          </h1>
          <p className="text-aurum-gray font-medium">
            {currentDate} <span className="mx-2">•</span> Monthly Overview
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 bg-white border border-aurum-gray-light text-aurum-ink px-4 py-2.5 rounded-xl font-medium hover:border-aurum-gold hover:text-aurum-gold transition-all shadow-sm">
            <Building2 size={18} />
            <span className="hidden sm:inline">Connect Bank</span>
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-aurum-ink text-white px-5 py-2.5 rounded-xl font-medium hover:bg-black transition-all shadow-md shadow-aurum-ink/20"
          >
            <Plus size={18} />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Net Worth */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-aurum-gray-light hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-4 text-aurum-gray">
            <div className="w-10 h-10 rounded-full bg-aurum-bg flex items-center justify-center text-aurum-ink">
              <Wallet size={20} />
            </div>
            <span className="font-medium">Net Worth</span>
          </div>
          <div className="font-serif text-3xl font-bold text-aurum-ink mb-2">
            ${stats.netWorth.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>

        {/* Monthly Income */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-aurum-gray-light hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-4 text-aurum-gray">
            <div className="w-10 h-10 rounded-full bg-aurum-bg flex items-center justify-center text-aurum-green">
              <TrendingUp size={20} />
            </div>
            <span className="font-medium">Monthly Income</span>
          </div>
          <div className="font-serif text-3xl font-bold text-aurum-ink mb-2">
            ${stats.currentIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className={`flex items-center gap-1.5 text-sm font-medium ${stats.incomeChange >= 0 ? 'text-aurum-green' : 'text-aurum-red'}`}>
            {stats.incomeChange >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            <span>{Math.abs(stats.incomeChange).toFixed(1)}% from last month</span>
          </div>
        </div>

        {/* Monthly Spend */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-aurum-gray-light hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-4 text-aurum-gray">
            <div className="w-10 h-10 rounded-full bg-aurum-bg flex items-center justify-center text-aurum-red">
              <TrendingDown size={20} />
            </div>
            <span className="font-medium">Monthly Spend</span>
          </div>
          <div className="font-serif text-3xl font-bold text-aurum-ink mb-2">
            ${stats.currentSpend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className={`flex items-center gap-1.5 text-sm font-medium ${stats.spendChange <= 0 ? 'text-aurum-green' : 'text-aurum-red'}`}>
            {stats.spendChange <= 0 ? <TrendingDown size={16} /> : <TrendingUp size={16} />}
            <span>{Math.abs(stats.spendChange).toFixed(1)}% from last month</span>
          </div>
        </div>

        {/* Savings Rate */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-aurum-gray-light hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-4 text-aurum-gray">
            <div className="w-10 h-10 rounded-full bg-aurum-bg flex items-center justify-center text-aurum-gold">
              <PiggyBank size={20} />
            </div>
            <span className="font-medium">Savings Rate</span>
          </div>
          <div className="font-serif text-3xl font-bold text-aurum-ink mb-2">
            {stats.currentSavingsRate.toFixed(1)}%
          </div>
          <div className={`flex items-center gap-1.5 text-sm font-medium ${stats.savingsRateChange >= 0 ? 'text-aurum-green' : 'text-aurum-red'}`}>
            {stats.savingsRateChange >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            <span>{Math.abs(stats.savingsRateChange).toFixed(1)}% from last month</span>
          </div>
        </div>
      </div>

      {/* Charts & Insights Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Income vs Expenses Chart */}
        <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-aurum-gray-light">
          <div className="mb-8">
            <h2 className="font-serif text-2xl font-bold text-aurum-ink mb-1">Income vs Expenses</h2>
            <p className="text-aurum-gray font-medium">6-month cash flow overview</p>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cashFlowData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e5" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#8e8e8e', fontSize: 12, fontWeight: 500 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#8e8e8e', fontSize: 12, fontWeight: 500 }}
                  tickFormatter={(value) => `$${value / 1000}k`}
                />
                <Tooltip 
                  cursor={{ fill: '#fdfbf7' }}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e5e5e5', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                />
                <Bar dataKey="Income" fill="#275945" radius={[4, 4, 0, 0]} barSize={32} />
                <Bar dataKey="Expenses" fill="#c5a059" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-6 mt-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm bg-[#275945]" />
              <span className="text-sm font-medium text-aurum-gray">Income</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm bg-[#c5a059]" />
              <span className="text-sm font-medium text-aurum-gray">Expenses</span>
            </div>
          </div>
        </div>

        {/* AI Insights */}
        <div className="bg-[#111111] p-6 md:p-8 rounded-3xl shadow-xl border border-[#222222] text-white flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <h2 className="font-serif text-2xl font-bold">AI Insights</h2>
            <div className="bg-aurum-gold text-[#111111] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
              Powered by AI
            </div>
          </div>

          <div className="space-y-4 flex-1">
            {/* Savings Insight */}
            <div className="bg-[#1e1e1e] p-5 rounded-2xl border-l-4 border-aurum-green">
              <div className="flex items-center gap-2 text-aurum-green mb-2">
                <Target size={16} />
                <span className="text-xs font-bold uppercase tracking-wider">Savings</span>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">
                Your savings rate of {stats.currentSavingsRate.toFixed(1)}% is looking {stats.currentSavingsRate > 20 ? 'great' : 'like it could improve'}. Keep optimizing your expenses to reach your goals faster.
              </p>
            </div>

            {/* Spending Alert */}
            <div className="bg-[#1e1e1e] p-5 rounded-2xl border-l-4 border-aurum-red">
              <div className="flex items-center gap-2 text-aurum-red mb-2">
                <AlertTriangle size={16} />
                <span className="text-xs font-bold uppercase tracking-wider">Spending Alert</span>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">
                {stats.spendChange > 0 
                  ? `Your expenses are up ${stats.spendChange.toFixed(1)}% this month. Review your recent transactions to find areas to cut back.`
                  : `Great job! Your expenses are down ${Math.abs(stats.spendChange).toFixed(1)}% this month.`}
              </p>
            </div>

            {/* Opportunity */}
            <div className="bg-[#1e1e1e] p-5 rounded-2xl border-l-4 border-aurum-gold">
              <div className="flex items-center gap-2 text-aurum-gold mb-2">
                <Lightbulb size={16} />
                <span className="text-xs font-bold uppercase tracking-wider">Opportunity</span>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">
                Consider moving excess cash to a high-yield savings account or investing it to combat inflation and grow your wealth.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-aurum-gray-light overflow-hidden">
        <div className="mb-6">
          <h2 className="font-serif text-2xl font-bold text-aurum-ink mb-1">Recent Transactions</h2>
          <p className="text-aurum-gray font-medium">Last 5 transactions across all accounts</p>
        </div>
        
        {recentTransactions.length === 0 ? (
          <div className="text-center py-8 text-aurum-gray">
            No transactions yet. Add one to get started!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-aurum-gray-light">
                  <th className="py-4 px-4 text-xs font-bold text-aurum-gray uppercase tracking-wider">Date</th>
                  <th className="py-4 px-4 text-xs font-bold text-aurum-gray uppercase tracking-wider">Description</th>
                  <th className="py-4 px-4 text-xs font-bold text-aurum-gray uppercase tracking-wider">Category</th>
                  <th className="py-4 px-4 text-xs font-bold text-aurum-gray uppercase tracking-wider text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((tx) => (
                  <tr key={tx.id} className="border-b border-aurum-gray-light/50 last:border-0 hover:bg-aurum-bg/50 transition-colors">
                    <td className="py-4 px-4 text-sm font-medium text-aurum-gray whitespace-nowrap">
                      {new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-4 px-4 text-sm font-medium text-aurum-ink whitespace-nowrap">{tx.description}</td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-aurum-bg text-aurum-gray">
                        {tx.category}
                      </span>
                    </td>
                    <td className={`py-4 px-4 text-sm font-bold text-right whitespace-nowrap ${tx.type === 'income' ? 'text-aurum-green' : 'text-aurum-ink'}`}>
                      {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Transaction Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-md rounded-3xl shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="p-6 border-b border-aurum-gray-light flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-lg">Add Transaction</h3>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-aurum-bg flex items-center justify-center text-aurum-gray hover:text-aurum-ink transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Toggle Options */}
                <div className="flex bg-aurum-bg p-1 rounded-xl relative">
                  <button
                    onClick={() => { setTxType('expense'); setCategory(expenseCategories[0]); }}
                    className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors relative z-10 ${txType === 'expense' ? 'text-aurum-ink' : 'text-aurum-gray hover:text-aurum-ink'}`}
                  >
                    Expense
                  </button>
                  <button
                    onClick={() => { setTxType('income'); setCategory(incomeCategories[0]); }}
                    className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors relative z-10 ${txType === 'income' ? 'text-aurum-ink' : 'text-aurum-gray hover:text-aurum-ink'}`}
                  >
                    Income
                  </button>
                  <motion.div 
                    className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-lg shadow-sm"
                    animate={{ left: txType === 'expense' ? 4 : '50%' }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-aurum-ink mb-1.5">Amount</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-aurum-gray font-medium text-lg">$</span>
                      <input 
                        type="number" 
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full pl-8 pr-4 py-3 rounded-xl border border-aurum-gray-light bg-aurum-bg focus:bg-white focus:outline-none focus:ring-2 focus:ring-aurum-gold/50 focus:border-aurum-gold transition-all text-lg font-medium"
                        placeholder="0.00"
                        autoFocus
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-aurum-ink mb-1.5 mt-2">Category</label>
                    <select 
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-aurum-gray-light bg-aurum-bg focus:bg-white focus:outline-none focus:ring-2 focus:ring-aurum-gold/50 focus:border-aurum-gold transition-all font-medium appearance-none"
                    >
                      {(txType === 'expense' ? expenseCategories : incomeCategories).map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-aurum-ink mb-1.5 mt-2">Date</label>
                    <div className="relative">
                      <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-aurum-gray" size={18} />
                      <input 
                        type="date" 
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-aurum-gray-light bg-aurum-bg focus:bg-white focus:outline-none focus:ring-2 focus:ring-aurum-gold/50 focus:border-aurum-gold transition-all font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-aurum-ink mb-1.5 mt-2">Description</label>
                    <input 
                      type="text" 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-aurum-gray-light bg-aurum-bg focus:bg-white focus:outline-none focus:ring-2 focus:ring-aurum-gold/50 focus:border-aurum-gold transition-all"
                      placeholder="What was this for?"
                    />
                  </div>
                </div>

                <button 
                  onClick={handleAddTransaction}
                  disabled={isSubmitting || !amount}
                  className="w-full bg-aurum-ink text-white py-3.5 rounded-xl font-medium mt-4 hover:bg-black transition-colors shadow-lg shadow-aurum-ink/20 disabled:opacity-70"
                >
                  {isSubmitting ? 'Saving...' : 'Save Transaction'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
