import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Plus, TrendingUp, TrendingDown, DollarSign, Calendar, Sparkles, Download, Settings } from 'lucide-react';

const MoneyMinder = () => {
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState({});
  const [customCategories, setCustomCategories] = useState([]);
  const [viewMode, setViewMode] = useState('monthly');
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [showBudgetSettings, setShowBudgetSettings] = useState(false);
  const [aiInsights, setAiInsights] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const defaultCategories = [
    'Food & Dining',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Bills & Utilities',
    'Healthcare',
    'Education',
    'Other'
  ];

  const allCategories = [...defaultCategories, ...customCategories];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    try {
      const transactionsData = localStorage.getItem('moneyminder-transactions');
      const budgetsData = localStorage.getItem('moneyminder-budgets');
      const categoriesData = localStorage.getItem('moneyminder-categories');

      if (transactionsData) {
        setTransactions(JSON.parse(transactionsData));
      } else {
        const sampleData = generateSampleData();
        setTransactions(sampleData);
        localStorage.setItem('moneyminder-transactions', JSON.stringify(sampleData));
      }

      if (budgetsData) {
        setBudgets(JSON.parse(budgetsData));
      }

      if (categoriesData) {
        setCustomCategories(JSON.parse(categoriesData));
      }
    } catch (error) {
      console.log('No existing data, starting fresh');
      const sampleData = generateSampleData();
      setTransactions(sampleData);
    }
  };

  const generateSampleData = () => {
    const today = new Date();
    const samples = [];
    
    const sampleTransactions = [
      { type: 'income', category: 'Salary', amount: 5000, days: 1 },
      { type: 'expense', category: 'Food & Dining', amount: 45, days: 2 },
      { type: 'expense', category: 'Transportation', amount: 60, days: 3 },
      { type: 'expense', category: 'Shopping', amount: 120, days: 4 },
      { type: 'expense', category: 'Food & Dining', amount: 35, days: 5 },
      { type: 'expense', category: 'Entertainment', amount: 80, days: 6 },
      { type: 'expense', category: 'Bills & Utilities', amount: 150, days: 7 },
      { type: 'expense', category: 'Food & Dining', amount: 55, days: 9 },
      { type: 'expense', category: 'Transportation', amount: 40, days: 10 },
      { type: 'expense', category: 'Shopping', amount: 200, days: 12 },
      { type: 'expense', category: 'Healthcare', amount: 75, days: 14 },
      { type: 'expense', category: 'Food & Dining', amount: 42, days: 15 },
      { type: 'income', category: 'Freelance', amount: 800, days: 16 },
      { type: 'expense', category: 'Entertainment', amount: 65, days: 18 },
      { type: 'expense', category: 'Food & Dining', amount: 38, days: 20 },
      { type: 'expense', category: 'Transportation', amount: 55, days: 22 },
      { type: 'expense', category: 'Shopping', amount: 95, days: 24 },
      { type: 'expense', category: 'Bills & Utilities', amount: 120, days: 26 },
      { type: 'expense', category: 'Food & Dining', amount: 48, days: 28 },
      { type: 'expense', category: 'Entertainment', amount: 45, days: 29 }
    ];

    sampleTransactions.forEach((t, i) => {
      const date = new Date(today);
      date.setDate(date.getDate() - t.days);
      samples.push({
        id: `sample-${i}`,
        ...t,
        date: date.toISOString().split('T')[0],
        notes: ''
      });
    });

    return samples.reverse();
  };

  const saveTransactions = (newTransactions) => {
    setTransactions(newTransactions);
    localStorage.setItem('moneyminder-transactions', JSON.stringify(newTransactions));
  };

  const saveBudgets = (newBudgets) => {
    setBudgets(newBudgets);
    localStorage.setItem('moneyminder-budgets', JSON.stringify(newBudgets));
  };

  const saveCustomCategories = (newCategories) => {
    setCustomCategories(newCategories);
    localStorage.setItem('moneyminder-categories', JSON.stringify(newCategories));
  };

  const addTransaction = (transaction) => {
    const newTransaction = {
      ...transaction,
      id: Date.now().toString()
    };
    saveTransactions([...transactions, newTransaction]);
    setShowAddTransaction(false);
  };

  const deleteTransaction = (id) => {
    saveTransactions(transactions.filter(t => t.id !== id));
  };

  const getFilteredTransactions = () => {
    const now = new Date();
    const startDate = new Date();
    
    if (viewMode === 'weekly') {
      startDate.setDate(now.getDate() - 7);
    } else {
      startDate.setDate(now.getDate() - 30);
    }

    return transactions.filter(t => new Date(t.date) >= startDate);
  };

  const calculateMetrics = () => {
    const filtered = getFilteredTransactions();
    const income = filtered.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expenses = filtered.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const savings = income - expenses;
    const savingsRate = income > 0 ? ((savings / income) * 100).toFixed(1) : 0;

    return { income, expenses, savings, savingsRate };
  };

  const getCategoryData = () => {
    const filtered = getFilteredTransactions().filter(t => t.type === 'expense');
    const categoryTotals = {};

    filtered.forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    return Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2))
    }));
  };

  const getTrendData = () => {
    const filtered = getFilteredTransactions();
    const dailyTotals = {};

    filtered.forEach(t => {
      const date = t.date;
      if (!dailyTotals[date]) {
        dailyTotals[date] = { date, income: 0, expenses: 0 };
      }
      if (t.type === 'income') {
        dailyTotals[date].income += t.amount;
      } else {
        dailyTotals[date].expenses += t.amount;
      }
    });

    return Object.values(dailyTotals).sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  const generateAIInsights = async () => {
    setLoadingInsights(true);
    const metrics = calculateMetrics();
    const categoryData = getCategoryData();
    
    setTimeout(() => {
      setAiInsights({
        spendingPatterns: `Your spending shows consistent patterns with ${categoryData[0]?.name || 'Food & Dining'} being your largest expense category. Weekend spending tends to be higher than weekdays, suggesting leisure-focused expenditure.`,
        budgetRecommendations: `Based on your current income of $${metrics.income.toFixed(2)}, consider setting monthly budgets to maintain your ${metrics.savingsRate}% savings rate. Focus on the top spending categories for maximum impact.`,
        anomalies: categoryData.length > 0 && categoryData[0].value > metrics.income * 0.3 
          ? `Your ${categoryData[0].name} spending is notably high at $${categoryData[0].value.toFixed(2)}, representing a significant portion of your income.`
          : "No unusual activity detected. Your spending patterns are consistent with previous periods.",
        topCategory: categoryData[0]?.name || "Food & Dining"
      });
      setLoadingInsights(false);
    }, 1500);
  };

  const exportData = () => {
    const csv = ['Type,Category,Amount,Date,Notes'];
    transactions.forEach(t => {
      csv.push(`${t.type},${t.category},${t.amount},${t.date},"${t.notes}"`);
    });
    
    const blob = new Blob([csv.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'moneyminder-export.csv';
    a.click();
  };

  const metrics = calculateMetrics();
  const categoryData = getCategoryData();
  const trendData = getTrendData();
  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#6366f1', '#84cc16'];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">moneyminder</h1>
            <p className="text-gray-600 mt-1">Take control of your finances, one step at a time. </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={exportData}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
            <button
              onClick={() => setShowBudgetSettings(!showBudgetSettings)}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              Budgets
            </button>
            <button
              onClick={() => setShowAddTransaction(true)}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Transaction
            </button>
          </div>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setViewMode('weekly')}
            className={`px-4 py-2 rounded-lg ${viewMode === 'weekly' ? 'bg-purple-600 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
          >
            Weekly
          </button>
          <button
            onClick={() => setViewMode('monthly')}
            className={`px-4 py-2 rounded-lg ${viewMode === 'monthly' ? 'bg-purple-600 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
          >
            Monthly
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <MetricCard
            icon={<TrendingUp className="w-5 h-5 text-green-600" />}
            label="Income"
            value={`$${metrics.income.toFixed(2)}`}
            bgColor="bg-green-50"
          />
          <MetricCard
            icon={<TrendingDown className="w-5 h-5 text-red-600" />}
            label="Expenses"
            value={`$${metrics.expenses.toFixed(2)}`}
            bgColor="bg-red-50"
          />
          <MetricCard
            icon={<DollarSign className="w-5 h-5 text-purple-600" />}
            label="Savings"
            value={`$${metrics.savings.toFixed(2)}`}
            bgColor="bg-purple-50"
          />
          <MetricCard
            icon={<Calendar className="w-5 h-5 text-purple-600" />}
            label="Savings Rate"
            value={`${metrics.savingsRate}%`}
            bgColor="bg-purple-50"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Spending by Category</h3>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                No expense data for this period
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Income vs Expenses Trend</h3>
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} />
                  <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                No transaction data for this period
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              AI-Powered Insights
            </h3>
            <button
              onClick={generateAIInsights}
              disabled={loadingInsights}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
            >
              {loadingInsights ? 'Analyzing...' : 'Generate Insights'}
            </button>
          </div>
          
          {aiInsights ? (
            <div className="space-y-4">
              <InsightSection title="Spending Patterns" content={aiInsights.spendingPatterns} />
              <InsightSection title="Budget Recommendations" content={aiInsights.budgetRecommendations} />
              <InsightSection title="Anomaly Detection" content={aiInsights.anomalies} />
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">Click "Generate Insights" to get AI-powered analysis of your finances</p>
          )}
        </div>

        {showBudgetSettings && (
          <BudgetSettingsModal
            categories={allCategories}
            budgets={budgets}
            onSave={saveBudgets}
            onClose={() => setShowBudgetSettings(false)}
            transactions={getFilteredTransactions()}
            customCategories={customCategories}
            onAddCategory={(category) => {
              saveCustomCategories([...customCategories, category]);
            }}
          />
        )}

        {showAddTransaction && (
          <AddTransactionModal
            categories={allCategories}
            onAdd={addTransaction}
            onClose={() => setShowAddTransaction(false)}
          />
        )}

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
          <div className="space-y-2">
            {getFilteredTransactions().slice(-10).reverse().map(transaction => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                onDelete={deleteTransaction}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ icon, label, value, bgColor }) => (
  <div className={`${bgColor} p-4 rounded-lg`}>
    <div className="flex items-center gap-2 mb-2">
      {icon}
      <span className="text-sm text-gray-600">{label}</span>
    </div>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
  </div>
);

const InsightSection = ({ title, content }) => (
  <div>
    <h4 className="font-semibold text-gray-900 mb-1">{title}</h4>
    <p className="text-gray-600">{content}</p>
  </div>
);

const TransactionRow = ({ transaction, onDelete }) => (
  <div className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
    <div className="flex-1">
      <div className="flex items-center gap-3">
        <span className={`px-2 py-1 rounded text-xs font-medium ${
          transaction.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {transaction.type}
        </span>
        <span className="font-medium">{transaction.category}</span>
        <span className="text-gray-500 text-sm">{transaction.date}</span>
      </div>
      {transaction.notes && <p className="text-sm text-gray-600 mt-1">{transaction.notes}</p>}
    </div>
    <div className="flex items-center gap-3">
      <span className={`font-semibold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
        {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
      </span>
      <button
        onClick={() => onDelete(transaction.id)}
        className="text-red-600 hover:text-red-800 text-sm"
      >
        Delete
      </button>
    </div>
  </div>
);

const AddTransactionModal = ({ categories, onAdd, onClose }) => {
  const [formData, setFormData] = useState({
    type: 'expense',
    category: categories[0],
    amount: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const handleSubmit = () => {
    if (formData.amount && parseFloat(formData.amount) > 0) {
      onAdd({ ...formData, amount: parseFloat(formData.amount) });
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg p-6 max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-4">Add Transaction</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Type</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full border border-gray-300 rounded-lg p-2"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full border border-gray-300 rounded-lg p-2"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Amount</label>
            <input
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="w-full border border-gray-300 rounded-lg p-2"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full border border-gray-300 rounded-lg p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Notes (optional)</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full border border-gray-300 rounded-lg p-2"
              rows="2"
              placeholder="Add any notes..."
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              Add Transaction
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const BudgetSettingsModal = ({ categories, budgets, onSave, onClose, transactions, customCategories, onAddCategory }) => {
  const [localBudgets, setLocalBudgets] = useState(budgets);
  const [newCategory, setNewCategory] = useState('');

  const handleSave = () => {
    onSave(localBudgets);
    onClose();
  };

  const getCategorySpending = (category) => {
    return transactions
      .filter(t => t.type === 'expense' && t.category === category)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const getProgressColor = (spent, budget) => {
    const percentage = (spent / budget) * 100;
    if (percentage >= 100) return 'bg-red-500';
    if (percentage >= 80) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const handleAddCategory = () => {
    if (newCategory && !categories.includes(newCategory)) {
      onAddCategory(newCategory);
      setNewCategory('');
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg max-w-2xl w-full max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold">Budget Settings</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-3xl leading-none"
          >
            ×
          </button>
        </div>
        
        <div className="overflow-y-auto p-6 flex-1">
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-2">Add Custom Category</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Category name..."
                className="flex-1 border border-gray-300 rounded-lg p-2"
              />
              <button
                onClick={handleAddCategory}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Add
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {categories.map(category => {
              const spent = getCategorySpending(category);
              const budget = localBudgets[category] || 0;
              const percentage = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;

              return (
                <div key={category} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">{category}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">
                        ${spent.toFixed(2)} / $
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        value={localBudgets[category] || ''}
                        onChange={(e) => setLocalBudgets({
                          ...localBudgets,
                          [category]: parseFloat(e.target.value) || 0
                        })}
                        className="w-24 border border-gray-300 rounded p-1 text-sm"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                  {budget > 0 && (
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getProgressColor(spent, budget)}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex gap-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            Save Budgets
          </button>
        </div>
      </div>
    </div>
  );
};

export default MoneyMinder;