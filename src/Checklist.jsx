import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';

export default function Checklist() {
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

  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem('packing-checklist');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        // if stored array is empty, seed defaults
      }
      return defaultItems.map((t, i) => ({ id: Date.now() + i, text: t, done: false }));
    } catch {
      return defaultItems.map((t, i) => ({ id: Date.now() + i, text: t, done: false }));
    }
  });
  const [value, setValue] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('packing-checklist', JSON.stringify(items));
  }, [items]);

  function addItem() {
    const text = value.trim();
    if (!text) return;
    setItems((s) => [{ id: Date.now(), text, done: false }, ...s]);
    setValue('');
    inputRef.current?.focus();
  }

  function toggleDone(id) {
    setItems((s) => s.map((it) => it.id === id ? { ...it, done: !it.done } : it));
  }

  function removeItem(id) {
    setItems((s) => s.filter((it) => it.id !== id));
  }

  function clearCompleted() {
    setItems((s) => s.filter((it) => !it.done));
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
