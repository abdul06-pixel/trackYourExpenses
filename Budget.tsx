import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, X, Calendar as CalendarIcon } from 'lucide-react';
import { User } from 'firebase/auth';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useTransactions } from '../hooks/useTransactions';
import { useCategoryLimits } from '../hooks/useCategoryLimits';

interface Category {
  id: string;
  name: string;
  limit: number;
  spent: number;
  icon: string;
}

const defaultCategories = [
  { id: '1', name: 'Food & Dining', defaultLimit: 0, icon: '🍽️' },
  { id: '2', name: 'Transportation', defaultLimit: 0, icon: '🚗' },
  { id: '3', name: 'Utilities & Bills', defaultLimit: 0, icon: '💡' },
  { id: '4', name: 'Entertainment', defaultLimit: 0, icon: '🎬' },
  { id: '5', name: 'Healthcare', defaultLimit: 0, icon: '⚕️' },
  { id: '6', name: 'Shopping', defaultLimit: 0, icon: '🛍️' },
];

interface BudgetProps {
  user: User;
}

export default function Budget({ user }: BudgetProps) {
  const { transactions } = useTransactions(user.uid);
  const customLimits = useCategoryLimits(user.uid);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [expenseType, setExpenseType] = useState<'today' | 'previous'>('today');
  
  const [amount, setAmount] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

  const categories: Category[] = useMemo(() => {
    return defaultCategories.map(cat => {
      const limit = customLimits[cat.id] !== undefined ? customLimits[cat.id] : cat.defaultLimit;
      
      const spent = transactions
        .filter(tx => tx.type === 'expense' && tx.category === cat.name && tx.date.startsWith(currentMonth))
        .reduce((sum, tx) => sum + tx.amount, 0);

      return {
        ...cat,
        limit,
        spent
      };
    });
  }, [transactions, customLimits, currentMonth]);

  const handleAddExpenseClick = (category: Category) => {
    setSelectedCategory(category);
    setAmount('');
    setNote('');
    setExpenseType('today');
    setSelectedDate(new Date().toISOString().split('T')[0]);
    setIsModalOpen(true);
  };

  const handleLimitChange = async (id: string, newLimitStr: string) => {
    const limit = parseFloat(newLimitStr.replace(/[^0-9.]/g, '')) || 0;
    try {
      await setDoc(doc(db, 'categoryLimits', `${user.uid}_${id}`), {
        userId: user.uid,
        categoryId: id,
        limit
      });
    } catch (error) {
      console.error("Error updating limit:", error);
    }
  };

  const handleSaveExpense = async () => {
    if (!selectedCategory || !amount || isNaN(Number(amount))) return;
    
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'transactions'), {
        userId: user.uid,
        amount: parseFloat(amount),
        category: selectedCategory.name,
        date: expenseType === 'today' ? new Date().toISOString().split('T')[0] : selectedDate,
        description: note || selectedCategory.name,
        type: 'expense',
        createdAt: Date.now()
      });
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error adding expense:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-3xl font-bold text-aurum-ink">Monthly Budget</h2>
        <div className="text-aurum-gray font-medium">
          {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => {
          const progress = category.limit > 0 ? Math.min((category.spent / category.limit) * 100, 100) : (category.spent > 0 ? 100 : 0);
          const isNearLimit = progress >= 85;
          const isOverLimit = progress >= 100;

          return (
            <div key={category.id} className="bg-white p-6 rounded-3xl shadow-sm border border-aurum-gray-light hover:shadow-md transition-shadow relative group">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-aurum-bg flex items-center justify-center text-2xl">
                    {category.icon}
                  </div>
                  <h3 className="font-semibold text-lg text-aurum-ink">{category.name}</h3>
                </div>
                <button 
                  onClick={() => handleAddExpenseClick(category)}
                  className="w-8 h-8 rounded-full bg-aurum-bg flex items-center justify-center text-aurum-ink hover:bg-aurum-gold hover:text-white transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-aurum-gray">Monthly Limit</span>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-aurum-gray font-medium">$</span>
                    <input 
                      type="text" 
                      value={category.limit.toLocaleString()}
                      onChange={(e) => handleLimitChange(category.id, e.target.value)}
                      className="w-24 pl-6 pr-2 py-1 text-right font-medium text-aurum-ink bg-aurum-bg rounded-lg border border-transparent focus:border-aurum-gold focus:bg-white focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-sm font-medium text-aurum-gray mb-1">Spent</div>
                    <div className="font-serif text-2xl font-bold text-aurum-ink">${category.spent.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-aurum-gray mb-1">Left</div>
                    <div className={`font-medium ${isOverLimit ? 'text-aurum-red' : 'text-aurum-green'}`}>
                      ${Math.max(category.limit - category.spent, 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="h-2.5 w-full bg-aurum-bg rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-full rounded-full ${
                      isOverLimit ? 'bg-aurum-red' : isNearLimit ? 'bg-aurum-gold' : 'bg-aurum-ink'
                    }`}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Expense Modal */}
      <AnimatePresence>
        {isModalOpen && selectedCategory && (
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
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-aurum-bg flex items-center justify-center text-xl">
                    {selectedCategory.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Add Expense</h3>
                    <p className="text-sm text-aurum-gray">{selectedCategory.name}</p>
                  </div>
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
                    onClick={() => setExpenseType('today')}
                    className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors relative z-10 ${expenseType === 'today' ? 'text-aurum-ink' : 'text-aurum-gray hover:text-aurum-ink'}`}
                  >
                    Today
                  </button>
                  <button
                    onClick={() => setExpenseType('previous')}
                    className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors relative z-10 ${expenseType === 'previous' ? 'text-aurum-ink' : 'text-aurum-gray hover:text-aurum-ink'}`}
                  >
                    Previous Date
                  </button>
                  <motion.div 
                    className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-lg shadow-sm"
                    animate={{ left: expenseType === 'today' ? 4 : '50%' }}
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

                  <AnimatePresence mode="wait">
                    {expenseType === 'previous' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <label className="block text-sm font-medium text-aurum-ink mb-1.5 mt-2">Date</label>
                        <div className="relative">
                          <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-aurum-gray" size={18} />
                          <input 
                            type="date" 
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 rounded-xl border border-aurum-gray-light bg-aurum-bg focus:bg-white focus:outline-none focus:ring-2 focus:ring-aurum-gold/50 focus:border-aurum-gold transition-all font-medium"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div>
                    <label className="block text-sm font-medium text-aurum-ink mb-1.5 mt-2">Note (Optional)</label>
                    <input 
                      type="text" 
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-aurum-gray-light bg-aurum-bg focus:bg-white focus:outline-none focus:ring-2 focus:ring-aurum-gold/50 focus:border-aurum-gold transition-all"
                      placeholder="What was this for?"
                    />
                  </div>
                </div>

                <button 
                  onClick={handleSaveExpense}
                  disabled={isSubmitting || !amount}
                  className="w-full bg-aurum-ink text-white py-3.5 rounded-xl font-medium mt-4 hover:bg-black transition-colors shadow-lg shadow-aurum-ink/20 disabled:opacity-70"
                >
                  {isSubmitting ? 'Saving...' : 'Save Expense'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
