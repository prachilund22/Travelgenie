import React from 'react';
import { Link } from 'react-router-dom';
import AccountProfileControl from './AccountProfileControl';
import { useTrips } from './tripsStorage';
import { getTripBudgets, saveTripBudgets } from './budgetStorage';

const expenseCategories = ['Food', 'Transport', 'Activities', 'Shopping', 'Other'];
const categoryColors = {
  'Package booking': '#0284c7',
  Food: '#f97316',
  Transport: '#14b8a6',
  Activities: '#a855f7',
  Shopping: '#ec4899',
  Other: '#eab308',
};

function getLocalDateValue() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value) {
  if (!value) return 'Date not set';
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function getTripDays(trip) {
  if (!trip.startDate || !trip.endDate) return 1;
  const start = new Date(`${trip.startDate}T00:00:00Z`);
  const end = new Date(`${trip.endDate}T00:00:00Z`);
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
  return Number.isFinite(days) && days > 1 ? days : 1;
}

function getCategoryTotals(expenses, packageCost) {
  const totals = {};
  if (packageCost > 0) totals['Package booking'] = packageCost;
  expenses.forEach((expense) => {
    const amount = Number(expense.amount);
    if (Number.isFinite(amount) && amount > 0) {
      totals[expense.category] = (totals[expense.category] || 0) + amount;
    }
  });
  return totals;
}

export default function Budget() {
  const { trips, error: tripsError } = useTrips();
  const bookings = trips.filter((trip) => trip.type === 'booking');
  const [selectedTripId, setSelectedTripId] = React.useState('');
  const [budgets, setBudgets] = React.useState({});
  const [budgetDraft, setBudgetDraft] = React.useState('');
  const [expenseForm, setExpenseForm] = React.useState({
    amount: '',
    category: 'Food',
    date: getLocalDateValue(),
    note: '',
  });
  const [editingExpenseId, setEditingExpenseId] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('All categories');
  const [error, setError] = React.useState('');
  const [notice, setNotice] = React.useState('');
  const [storageError, setStorageError] = React.useState('');

  React.useEffect(() => {
    let active = true;
    getTripBudgets()
      .then((savedBudgets) => {
        if (active) setBudgets(savedBudgets);
      })
      .catch((loadError) => {
        if (active) setStorageError(loadError.message);
      });
    return () => { active = false; };
  }, []);

  React.useEffect(() => {
    if (!bookings.length) {
      setSelectedTripId('');
      return;
    }
    if (!bookings.some((trip) => String(trip.id) === selectedTripId)) {
      setSelectedTripId(String(bookings[0].id));
    }
  }, [trips, selectedTripId]);

  const selectedTrip = bookings.find((trip) => String(trip.id) === selectedTripId) || bookings[0];
  const tripKey = selectedTrip ? String(selectedTrip.id) : '';
  const activeBudget = tripKey
    ? budgets[tripKey] || { limit: 0, expenses: [] }
    : { limit: 0, expenses: [] };
  const expenses = Array.isArray(activeBudget.expenses) ? activeBudget.expenses : [];
  const budgetLimit = Number(activeBudget.limit) || 0;
  const packageCost = Number(selectedTrip?.totalAmount) || 0;
  const expenseTotal = expenses.reduce((total, expense) => total + (Number(expense.amount) || 0), 0);
  const totalSpent = packageCost + expenseTotal;
  const remaining = budgetLimit - totalSpent;
  const spendingPercent = budgetLimit > 0 ? (totalSpent / budgetLimit) * 100 : 0;
  const tripDays = selectedTrip ? getTripDays(selectedTrip) : 1;
  const dailyAverage = totalSpent / tripDays;
  const categoryTotals = getCategoryTotals(expenses, packageCost);
  const chartTotal = Object.values(categoryTotals).reduce((total, value) => total + value, 0);
  const chartSegments = Object.entries(categoryTotals).reduce((segments, [category, value]) => {
    const previousEnd = segments.length ? segments[segments.length - 1].end : 0;
    const end = previousEnd + (chartTotal ? value / chartTotal * 100 : 0);
    segments.push({ category, value, start: previousEnd, end });
    return segments;
  }, []);
  const chartBackground = chartSegments.length
    ? `conic-gradient(${chartSegments.map(({ category, start, end }) =>
      `${categoryColors[category] || categoryColors.Other} ${start}% ${end}%`
    ).join(', ')})`
    : '#e2e8f0';
  const sortedExpenses = [...expenses].sort((first, second) =>
    second.date.localeCompare(first.date) ||
    String(second.createdAt || '').localeCompare(String(first.createdAt || ''))
  );
  const filteredExpenses = categoryFilter === 'All categories'
    ? sortedExpenses
    : sortedExpenses.filter((expense) => expense.category === categoryFilter);
  const showPackageBooking = packageCost > 0 &&
    (categoryFilter === 'All categories' || categoryFilter === 'Package booking');
  const displayedTotal = filteredExpenses.reduce(
    (total, expense) => total + (Number(expense.amount) || 0),
    showPackageBooking ? packageCost : 0
  );

  React.useEffect(() => {
    setBudgetDraft(budgetLimit > 0 ? String(budgetLimit) : '');
    setEditingExpenseId('');
    setExpenseForm({ amount: '', category: 'Food', date: getLocalDateValue(), note: '' });
    setError('');
    setNotice('');
  }, [tripKey, budgetLimit]);

  const persistBudgets = async (nextBudgets, successMessage) => {
    try {
      const savedBudgets = await saveTripBudgets(nextBudgets);
      setBudgets(savedBudgets);
      setError('');
      setNotice(successMessage);
      return true;
    } catch (saveError) {
      setError(saveError.message);
      return false;
    }
  };

  const handleBudgetSubmit = async (event) => {
    event.preventDefault();
    const nextLimit = Number(budgetDraft);
    if (!Number.isFinite(nextLimit) || nextLimit <= 0) {
      setError('Enter a budget greater than zero.');
      return;
    }
    await persistBudgets({
      ...budgets,
      [tripKey]: { ...activeBudget, limit: nextLimit },
    }, 'Trip budget saved.');
  };

  const handleExpenseSubmit = async (event) => {
    event.preventDefault();
    const amount = Number(expenseForm.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter an expense amount greater than zero.');
      return;
    }
    if (!expenseForm.date) {
      setError('Choose the date of this expense.');
      return;
    }

    const expense = {
      id: editingExpenseId || (window.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`),
      amount,
      category: expenseForm.category,
      date: expenseForm.date,
      note: expenseForm.note.trim(),
      createdAt: new Date().toISOString(),
    };
    const nextExpenses = editingExpenseId
      ? expenses.map((item) => item.id === editingExpenseId ? { ...expense, createdAt: item.createdAt } : item)
      : [...expenses, expense];

    const saved = await persistBudgets({
      ...budgets,
      [tripKey]: { ...activeBudget, expenses: nextExpenses },
    }, editingExpenseId ? 'Expense updated.' : 'Expense added.');
    if (!saved) return;
    setEditingExpenseId('');
    setExpenseForm({ amount: '', category: 'Food', date: getLocalDateValue(), note: '' });
  };

  const startEditingExpense = (expense) => {
    setEditingExpenseId(expense.id);
    setExpenseForm({
      amount: String(expense.amount),
      category: expense.category,
      date: expense.date,
      note: expense.note || '',
    });
    setError('');
    setNotice('');
  };

  const deleteExpense = async (expenseId) => {
    if (!window.confirm('Delete this expense? This cannot be undone.')) return;
    const saved = await persistBudgets({
      ...budgets,
      [tripKey]: { ...activeBudget, expenses: expenses.filter((expense) => expense.id !== expenseId) },
    }, 'Expense deleted.');
    if (!saved) return;
    if (editingExpenseId === expenseId) {
      setEditingExpenseId('');
      setExpenseForm({ amount: '', category: 'Food', date: getLocalDateValue(), note: '' });
    }
  };

  const progressColor = remaining < 0 ? 'bg-rose-500' : spendingPercent >= 80 ? 'bg-amber-400' : 'bg-emerald-400';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-6 sm:px-8">
        <Link to="/" className="text-sm font-semibold text-sky-700 transition hover:text-sky-800">← Back to Home</Link>
        <AccountProfileControl />
      </div>

      <main className="mx-auto max-w-7xl px-6 pb-16 sm:px-8">
        <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">Travel tools</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Trip budget</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">Keep your trip costs clear and stay in control of your spending.</p>
          </div>
          {bookings.length > 0 && (
            <label className="w-full sm:max-w-sm">
              <span className="text-sm font-semibold text-slate-700">Choose a trip</span>
              <select
                value={selectedTrip ? String(selectedTrip.id) : ''}
                onChange={(event) => setSelectedTripId(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
              >
                {bookings.map((trip) => (
                  <option key={trip.id} value={String(trip.id)}>
                    {trip.destination || trip.tripName} · {trip.bookingId}
                  </option>
                ))}
              </select>
            </label>
          )}
        </header>

        {storageError && (
          <p role="alert" className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {storageError}
          </p>
        )}
        {tripsError && (
          <p role="alert" className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {tripsError}
          </p>
        )}
        {error && (
          <p role="alert" className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {notice}
          </p>
        )}

        {bookings.length === 0 ? (
          <section className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <span className="text-5xl" aria-hidden="true">🧳</span>
            <h2 className="mt-5 text-2xl font-semibold">Book a trip to start a budget</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              Your budget and expenses are organized around each booking.
            </p>
            <Link to="/packages" className="mt-6 inline-flex rounded-full bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-700">
              Explore packages
            </Link>
          </section>
        ) : selectedTrip && (
          <>
            <section className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-sky-950 p-6 text-white shadow-lg sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-sky-200">Your trip</p>
                  <h2 className="mt-1 text-2xl font-semibold">{selectedTrip.destination || selectedTrip.tripName}</h2>
                  <p className="mt-2 text-sm text-slate-300">
                    {formatDate(selectedTrip.startDate)} – {formatDate(selectedTrip.endDate)}
                  </p>
                </div>
                <form onSubmit={handleBudgetSubmit} className="w-full rounded-2xl border border-white/15 bg-white/10 p-4 sm:max-w-md">
                  <label htmlFor="trip-budget-limit" className="text-sm font-semibold text-white">Set total trip budget</label>
                  <div className="mt-2 flex gap-2">
                    <div className="flex min-w-0 flex-1 items-center rounded-xl bg-white px-3 text-slate-500">
                      <span aria-hidden="true">₹</span>
                      <input
                        id="trip-budget-limit"
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={budgetDraft}
                        onChange={(event) => setBudgetDraft(event.target.value)}
                        placeholder="Enter amount"
                        disabled={Boolean(storageError)}
                        className="min-w-0 w-full border-0 bg-transparent px-2 py-2.5 text-sm text-slate-950 outline-none focus:ring-0"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={Boolean(storageError)}
                      className="rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Save budget
                    </button>
                  </div>
                </form>
              </div>
            </section>

            <section aria-label="Budget summary" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: 'Total budget', value: formatCurrency(budgetLimit), detail: budgetLimit > 0 ? 'Your spending limit' : 'Set a budget above', color: 'text-slate-950' },
                { label: 'Package booking', value: formatCurrency(packageCost), detail: 'Included in trip spending', color: 'text-sky-700' },
                { label: 'Other expenses', value: formatCurrency(expenseTotal), detail: `${expenses.length} recorded`, color: 'text-indigo-700' },
                { label: 'Remaining', value: budgetLimit > 0 ? formatCurrency(remaining) : '—', detail: budgetLimit > 0 ? `${formatCurrency(dailyAverage)} average per trip day` : 'Set a budget to track this', color: remaining < 0 ? 'text-rose-600' : 'text-emerald-700' },
              ].map((item) => (
                <article key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">{item.label}</p>
                  <p className={`mt-2 text-2xl font-semibold tracking-tight ${item.color}`}>{item.value}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.detail}</p>
                </article>
              ))}
            </section>

            {budgetLimit > 0 && (
              <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-slate-950">Budget health</h2>
                    <p className={`mt-1 text-sm font-medium ${remaining < 0 ? 'text-rose-600' : spendingPercent >= 80 ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {remaining < 0
                        ? `You’re ${formatCurrency(Math.abs(remaining))} over budget.`
                        : spendingPercent >= 80
                          ? `You’ve used ${Math.round(spendingPercent)}% of your budget.`
                          : 'You’re on track with your budget.'}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-slate-700">{formatCurrency(totalSpent)} / {formatCurrency(budgetLimit)}</p>
                </div>
                <div
                  className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-label="Trip budget spent"
                  aria-valuemin="0"
                  aria-valuemax={budgetLimit}
                  aria-valuenow={Math.min(totalSpent, budgetLimit)}
                >
                  <div
                    className={`h-full rounded-full transition-all ${progressColor}`}
                    style={{ width: `${Math.min(spendingPercent, 100)}%` }}
                  />
                </div>
              </section>
            )}

            <div className="mb-8 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">{editingExpenseId ? 'Update entry' : 'Track spending'}</p>
                  <h2 className="mt-1 text-xl font-semibold text-slate-950">{editingExpenseId ? 'Edit expense' : 'Add an expense'}</h2>
                </div>
                <form onSubmit={handleExpenseSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-medium text-slate-700">
                      Amount (₹)
                      <input
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={expenseForm.amount}
                        onChange={(event) => setExpenseForm({ ...expenseForm, amount: event.target.value })}
                        placeholder="e.g. 1200"
                        disabled={Boolean(storageError)}
                        className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3 text-slate-950 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100 disabled:bg-slate-100"
                      />
                    </label>
                    <label className="text-sm font-medium text-slate-700">
                      Category
                      <select
                        value={expenseForm.category}
                        onChange={(event) => setExpenseForm({ ...expenseForm, category: event.target.value })}
                        disabled={Boolean(storageError)}
                        className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-slate-950 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100 disabled:bg-slate-100"
                      >
                        {expenseCategories.map((category) => <option key={category}>{category}</option>)}
                      </select>
                    </label>
                  </div>
                  <label className="block text-sm font-medium text-slate-700">
                    Date
                    <input
                      type="date"
                      required
                      value={expenseForm.date}
                      onChange={(event) => setExpenseForm({ ...expenseForm, date: event.target.value })}
                      disabled={Boolean(storageError)}
                      className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3 text-slate-950 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100 disabled:bg-slate-100"
                    />
                  </label>
                  <label className="block text-sm font-medium text-slate-700">
                    Note <span className="font-normal text-slate-400">(optional)</span>
                    <input
                      type="text"
                      maxLength={100}
                      value={expenseForm.note}
                      onChange={(event) => setExpenseForm({ ...expenseForm, note: event.target.value })}
                      placeholder="What was this expense for?"
                      disabled={Boolean(storageError)}
                      className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3 text-slate-950 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100 disabled:bg-slate-100"
                    />
                  </label>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={Boolean(storageError)}
                      className="rounded-full bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {editingExpenseId ? 'Save changes' : 'Add expense'}
                    </button>
                    {editingExpenseId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingExpenseId('');
                          setExpenseForm({ amount: '', category: 'Food', date: getLocalDateValue(), note: '' });
                        }}
                        className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Where it goes</p>
                  <h2 className="mt-1 text-xl font-semibold text-slate-950">Spending breakdown</h2>
                </div>
                {chartSegments.length ? (
                  <div className="mt-6 grid items-center gap-6 sm:grid-cols-[200px_1fr]">
                    <div className="relative mx-auto h-48 w-48 rounded-full" style={{ background: chartBackground }} aria-label="Spending by category chart">
                      <div className="absolute inset-7 flex flex-col items-center justify-center rounded-full bg-white text-center">
                        <span className="text-xs font-medium text-slate-500">Total spent</span>
                        <span className="mt-1 text-lg font-bold text-slate-950">{formatCurrency(totalSpent)}</span>
                      </div>
                    </div>
                    <ul className="space-y-3">
                      {chartSegments.map(({ category, value }) => (
                        <li key={category}>
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="flex min-w-0 items-center gap-2 text-slate-700">
                              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: categoryColors[category] || categoryColors.Other }} />
                              <span className="truncate">{category}</span>
                            </span>
                            <span className="font-semibold text-slate-950">{formatCurrency(value)}</span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${chartTotal ? value / chartTotal * 100 : 0}%`,
                                backgroundColor: categoryColors[category] || categoryColors.Other,
                              }}
                            />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                    <p className="font-semibold text-slate-800">Your breakdown will appear here</p>
                    <p className="mt-2 text-sm leading-6 text-slate-500">Add an expense to see how your spending is divided.</p>
                  </div>
                )}
              </section>
            </div>

            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Your activity</p>
                  <h2 className="mt-1 text-xl font-semibold text-slate-950">Recent expenses</h2>
                </div>
                <p className="text-sm text-slate-500">
                  {categoryFilter === 'All categories'
                    ? `${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'}`
                    : `${filteredExpenses.length} of ${expenses.length} expenses`}
                </p>
              </div>
              <label className="mt-4 block max-w-xs text-xs font-semibold text-slate-600">
                Filter by category
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
                >
                  <option>All categories</option>
                  <option>Package booking</option>
                  {expenseCategories.map((category) => <option key={category}>{category}</option>)}
                </select>
              </label>
              {showPackageBooking && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-lg" aria-hidden="true">✈️</span>
                    <div>
                      <p className="font-semibold text-slate-900">Package booking</p>
                      <p className="text-xs text-slate-500">Booked cost · {selectedTrip.bookingId}</p>
                    </div>
                  </div>
                  <p className="font-semibold text-slate-950">{formatCurrency(packageCost)}</p>
                </div>
              )}
              {filteredExpenses.length ? (
                <ul className="divide-y divide-slate-100">
                  {filteredExpenses.map((expense) => (
                    <li key={expense.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
                          style={{ backgroundColor: `${categoryColors[expense.category] || categoryColors.Other}18` }}
                          aria-hidden="true"
                        >
                          {expense.category === 'Food' ? '🍽️' : expense.category === 'Transport' ? '🚕' : expense.category === 'Activities' ? '🎟️' : expense.category === 'Shopping' ? '🛍️' : '🧾'}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">{expense.note || expense.category}</p>
                          <p className="text-xs text-slate-500">{expense.category} · {formatDate(expense.date)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="font-semibold text-slate-950">{formatCurrency(Number(expense.amount) || 0)}</p>
                        <button type="button" onClick={() => startEditingExpense(expense)} className="text-sm font-semibold text-sky-700 hover:text-sky-900">Edit</button>
                        <button type="button" onClick={() => deleteExpense(expense.id)} className="text-sm font-semibold text-rose-600 hover:text-rose-800">Delete</button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : !showPackageBooking ? (
                <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                  <p className="font-semibold text-slate-800">
                    {categoryFilter === 'All categories' ? 'No expenses added yet' : 'No expenses in this category'}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {categoryFilter === 'All categories'
                      ? 'Add your first expense to start tracking this trip.'
                      : 'Choose another category or add an expense in this category.'}
                  </p>
                </div>
              ) : null}
              {(showPackageBooking || filteredExpenses.length > 0) && (
                <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-4">
                  <p className="font-bold text-slate-900">Total</p>
                  <p className="text-lg font-bold text-slate-950">{formatCurrency(displayedTotal)}</p>
                </div>
              )}
            </section>
            <p className="mt-5 text-center text-xs text-slate-500">Budgets and expenses are saved in this browser on this device.</p>
          </>
        )}
      </main>
    </div>
  );
}
