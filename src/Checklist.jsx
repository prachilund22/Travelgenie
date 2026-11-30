import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from './api';
import { useCurrentAccount } from './authStorage';

export default function Checklist() {
  const account = useCurrentAccount();
  const defaultItems = [
    'Passport',
    'Camera',
    'Clothes',
    'Charger',
    'Travel documents',
    'Sunglasses',
    'Medicines',
    'Toiletries',
  ];

  const [items, setItems] = useState(() => defaultItems.map((text, index) => ({ id: Date.now() + index, text, done: false })));
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const inputRef = useRef(null);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    apiRequest('/api/checklist')
      .then(async ({ items: savedItems }) => {
        if (!active) return;
        if (savedItems.length) {
          setItems(savedItems);
          return;
        }
        const defaults = defaultItems.map((text, index) => ({ id: `${Date.now()}-${index}`, text, done: false }));
        const saved = await apiRequest('/api/checklist', { method: 'PUT', body: { items: defaults } });
        if (active) setItems(saved.items);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [account?.id]);

  async function saveItems(nextItems) {
    setError('');
    try {
      const saved = await apiRequest('/api/checklist', { method: 'PUT', body: { items: nextItems } });
      setItems(saved.items);
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  function addItem() {
    const text = value.trim();
    if (!text) return;
    void saveItems([{ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, text, done: false }, ...items]);
    setValue('');
    inputRef.current?.focus();
  }

  function toggleDone(id) {
    void saveItems(items.map((it) => it.id === id ? { ...it, done: !it.done } : it));
  }

  function removeItem(id) {
    void saveItems(items.filter((it) => it.id !== id));
  }

  function clearCompleted() {
    void saveItems(items.filter((it) => !it.done));
  }

  return (
    <div className="min-h-screen py-10 bg-slate-50 text-slate-950">
      <div className="mx-auto max-w-4xl px-6">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="text-sm font-semibold text-sky-700">← Back to Home</Link>
        </div>

        <div className="rounded-[20px] border border-slate-200 bg-white p-6 shadow-soft">
          <div className="mb-4">
            <h1 className="text-2xl font-bold">Packing Checklist</h1>
            <p className="mt-1 text-sm text-slate-600">Add items to your packing checklist</p>
          </div>
          {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {isLoading && <p role="status" className="mb-4 text-sm text-slate-600">Loading your checklist…</p>}

          <div className="mb-4 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3">
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') addItem(); }}
              placeholder="Add an item..."
              className="w-full rounded-md border border-slate-200 px-4 py-3 outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-50"
            />
            <button onClick={addItem} className="rounded-full bg-sky-600 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-500">Add</button>
          </div>

          <div className="space-y-2">
            {items.length === 0 ? (
              <div className="text-sm text-slate-500">No items yet — start by adding something above.</div>
            ) : (
              items.map((it) => (
                <div key={it.id} className="flex items-center justify-between rounded-md border border-slate-100 bg-slate-50 p-3">
                  <div className="flex items-center gap-3">
                    <input type="checkbox" checked={it.done} onChange={() => toggleDone(it.id)} className="h-5 w-5" />
                    <div className={`${it.done ? 'line-through text-slate-400' : 'text-slate-900'}`}>{it.text}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => removeItem(it.id)} className="text-sm text-slate-500 hover:text-red-500">Remove</button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-4">
            <div className="text-sm text-slate-600">{items.filter(i => !i.done).length} items remaining</div>
          </div>
        </div>
      </div>
    </div>
  );
}
