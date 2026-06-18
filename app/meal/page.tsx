'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Plus, X, UtensilsCrossed, Wheat, Cookie, ChefHat, Sparkles, Save } from 'lucide-react';
import Link from 'next/link';

interface Meal {
  id: string;
  name: string;
  calories: number;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  unit: string;
  createdAt: string;
  updatedAt: string;
}

export default function MealPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [meals, setMeals] = useState<Meal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [unit, setUnit] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMeals = async () => {
    try {
      const response = await apiFetch('/meal');
      setMeals(response.data || []);
    } catch (err) {
      console.error('Failed to fetch meals:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user) {
      fetchMeals();
    }
  }, [authLoading, user]);

  const resetForm = () => {
    setName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
    setUnit('');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await apiFetch('/meal', {
        method: 'POST',
        body: JSON.stringify({
          name,
          calories: parseFloat(calories),
          carbs: carbs ? parseFloat(carbs) : undefined,
          fat: fat ? parseFloat(fat) : undefined,
          unit: unit || undefined,
          ...(protein ? { protein: parseFloat(protein) } : {}),
        }),
      });
      resetForm();
      setShowForm(false);
      await fetchMeals();
    } catch (err: any) {
      setError(err.message || 'Failed to save meal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    resetForm();
    setShowForm(false);
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-bottom border-zinc-100 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="p-2 -ml-2 rounded-full hover:bg-zinc-100 text-zinc-500 transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="font-display text-xl font-bold text-zinc-900">Meal Database</h1>
              <div className="flex items-center gap-1 text-zinc-500 text-xs font-medium">
                <UtensilsCrossed className="h-3 w-3" />
                {meals.length} meal{meals.length !== 1 ? 's' : ''} saved
              </div>
            </div>
          </div>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-200 transition-all hover:bg-emerald-700 active:scale-[0.97]"
            >
              <Plus className="h-4 w-4" />
              Add Meal
            </button>
          )}
        </div>
      </header>

      <main className="px-6 mt-6 space-y-6 max-w-md mx-auto">
        {/* Add Meal Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-white p-5 rounded-2xl border border-zinc-100 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-emerald-500" />
                    <h2 className="font-display text-base font-bold text-zinc-900">New Meal</h2>
                  </div>
                  <button
                    onClick={handleCancel}
                    className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-400 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600 border border-red-100">
                      {error}
                    </div>
                  )}

                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 ml-1">
                      Meal Name
                    </label>
                    <div className="relative">
                      <UtensilsCrossed className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl border border-zinc-200 bg-white py-3 pl-10 pr-4 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                        placeholder="e.g. Soto"
                      />
                    </div>
                  </div>

                  {/* Calories */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 ml-1">
                      Calories (kcal)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm font-semibold">🔥</span>
                      <input
                        type="number"
                        required
                        min="0"
                        step="0.1"
                        value={calories}
                        onChange={(e) => setCalories(e.target.value)}
                        className="w-full rounded-xl border border-zinc-200 bg-white py-3 pl-10 pr-4 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  {/* Macros */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 ml-1">
                        Protein (g)
                      </label>
                      <div className="relative">
                        <Wheat className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          value={protein}
                          onChange={(e) => setProtein(e.target.value)}
                          className="w-full rounded-xl border border-zinc-200 bg-white py-3 pl-10 pr-4 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                          placeholder="0"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 ml-1">
                        Carbs (g)
                      </label>
                      <div className="relative">
                        <Cookie className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          value={carbs}
                          onChange={(e) => setCarbs(e.target.value)}
                          className="w-full rounded-xl border border-zinc-200 bg-white py-3 pl-10 pr-4 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                          placeholder="0"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 ml-1">
                        Fat (g)
                      </label>
                      <div className="relative">
                        <ChefHat className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          value={fat}
                          onChange={(e) => setFat(e.target.value)}
                          className="w-full rounded-xl border border-zinc-200 bg-white py-3 pl-10 pr-4 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                          placeholder="0"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Unit */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 ml-1">
                      Unit
                    </label>
                    <input
                      type="text"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-white py-3 px-4 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                      placeholder="e.g. bowl, piece, cup"
                    />
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-900 py-3.5 font-bold text-white shadow-lg transition-all hover:bg-zinc-800 active:scale-[0.98] disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Meal
                      </>
                    )}
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Meal List */}
        <div className="space-y-3">
          {meals.length > 0 ? (
            meals.map((meal) => (
              <motion.div
                key={meal.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="h-9 w-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                      <UtensilsCrossed className="h-4 w-4 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-zinc-900">{meal.name}</h3>
                      {meal.unit && (
                        <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
                          Per {meal.unit}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-zinc-900">{meal.calories}</div>
                    <div className="text-[10px] text-zinc-400 font-medium">kcal</div>
                  </div>
                </div>

                {/* Macros */}
                {(meal.protein || meal.carbs || meal.fat) && (
                  <div className="flex items-center gap-4 mt-3 pt-3 border-t border-zinc-50">
                    {meal.protein != null && (
                      <div className="flex items-center gap-1.5">
                        <Wheat className="h-3 w-3 text-amber-500" />
                        <span className="text-xs font-medium text-zinc-600">{meal.protein}g</span>
                        <span className="text-[10px] text-zinc-400">protein</span>
                      </div>
                    )}
                    {meal.carbs != null && (
                      <div className="flex items-center gap-1.5">
                        <Cookie className="h-3 w-3 text-orange-500" />
                        <span className="text-xs font-medium text-zinc-600">{meal.carbs}g</span>
                        <span className="text-[10px] text-zinc-400">carbs</span>
                      </div>
                    )}
                    {meal.fat != null && (
                      <div className="flex items-center gap-1.5">
                        <ChefHat className="h-3 w-3 text-sky-500" />
                        <span className="text-xs font-medium text-zinc-600">{meal.fat}g</span>
                        <span className="text-[10px] text-zinc-400">fat</span>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            ))
          ) : (
            <div className="text-center py-12">
              <div className="h-16 w-16 rounded-2xl bg-zinc-100 flex items-center justify-center mx-auto mb-4">
                <UtensilsCrossed className="h-8 w-8 text-zinc-300" />
              </div>
              <h3 className="font-display text-base font-bold text-zinc-900 mb-1">No meals yet</h3>
              <p className="text-sm text-zinc-500">Add your first meal to the database</p>
              <button
                onClick={() => setShowForm(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-200 transition-all hover:bg-emerald-700 active:scale-[0.97]"
              >
                <Plus className="h-4 w-4" />
                Add Meal
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-zinc-100 px-6 py-3">
        <div className="max-w-md mx-auto flex items-center justify-around">
          <Link
            href="/dashboard"
            className="flex flex-col items-center gap-1 text-zinc-400 hover:text-zinc-900 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
            </svg>
            <span className="text-[10px] font-medium">Today</span>
          </Link>
          <Link
            href="/weekly"
            className="flex flex-col items-center gap-1 text-zinc-400 hover:text-zinc-900 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <rect x="3" y="12" width="4" height="8" rx="1" />
              <rect x="10" y="6" width="4" height="14" rx="1" />
              <rect x="17" y="9" width="4" height="11" rx="1" />
            </svg>
            <span className="text-[10px] font-medium">Week</span>
          </Link>
          <Link
            href="/meal"
            className="flex flex-col items-center gap-1 text-emerald-600"
          >
            <UtensilsCrossed className="h-5 w-5" />
            <span className="text-[10px] font-medium">Meal</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
