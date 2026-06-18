'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import { motion } from 'motion/react';
import { Plus, LogOut, Flame, TrendingUp, Calendar, Wheat, Cookie, ChefHat, BarChart3, UtensilsCrossed } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { user, logout, isLoading: authLoading } = useAuth();
  const [totalCalories, setTotalCalories] = useState<number>(0);
  const [recentMeals, setRecentMeals] = useState<any[]>([]);
  const [calorieGoal, setCalorieGoal] = useState<number>(2000);
  const [weeklyAvg, setWeeklyAvg] = useState<number | null>(null);
  const [totalProtein, setTotalProtein] = useState<number>(0);
  const [totalCarbs, setTotalCarbs] = useState<number>(0);
  const [totalFat, setTotalFat] = useState<number>(0);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchTodayData() {
      try {
        const today = new Date().toISOString().split('T')[0];
        const [caloriesResponse, mealsResponse, userResponse, weeklyAvgResponse] = await Promise.all([
          apiFetch('/calorie-entry/calories-today'),
          apiFetch(`/calorie-entry?dateFilter=${today}`),
          apiFetch('/user-management/my'),
          apiFetch('/calorie-entry/avg-calories-weekly')
        ]);
        
        const meals = mealsResponse.data || [];
        setTotalCalories(caloriesResponse.data.totalCalories);
        setRecentMeals(meals);
        setWeeklyAvg(weeklyAvgResponse.data?.avg_calories_weekly || null);
        
        // Calculate macro totals
        const protein = meals.reduce((sum: number, m: any) => sum + (m.protein || 0), 0);
        const carbs = meals.reduce((sum: number, m: any) => sum + (m.carbs || 0), 0);
        const fat = meals.reduce((sum: number, m: any) => sum + (m.fat || 0), 0);
        setTotalProtein(Math.round(protein));
        setTotalCarbs(Math.round(carbs));
        setTotalFat(Math.round(fat));
        
        // Set calorie goal from user data, default to 2000 if null
        const userGoal = userResponse.calorieGoal;
        setCalorieGoal(userGoal || 2000);
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setIsLoading(false);
      }
    }

    if (!authLoading && user) {
      fetchTodayData();
    }
  }, [authLoading, user]);

  const handleGoalUpdate = async () => {
    try {
      const goalValue = parseInt(tempGoal);
      if (isNaN(goalValue) || goalValue <= 0) return;
      
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';
      
      const response = await fetch(`${API_URL}/user-management/my`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ calorieGoal: goalValue }),
      });
      
      if (response.ok || response.status >= 200 && response.status < 300) {
        setCalorieGoal(goalValue);
        setIsEditingGoal(false);
      }
    } catch (err) {
      console.error('Failed to update goal:', err);
    }
  };

  const handleGoalClick = () => {
    setIsEditingGoal(true);
    setTempGoal(calorieGoal.toString());
  };

  const handleGoalBlur = () => {
    handleGoalUpdate();
  };

  const handleGoalKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleGoalUpdate();
    } else if (e.key === 'Escape') {
      setIsEditingGoal(false);
      setTempGoal('');
    }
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
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-bottom border-zinc-100 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-bold text-zinc-900">
            Hello, {user?.firstName || 'User'} {user?.lastName || 'User'}
          </h1>
          <div className="flex items-center gap-1 text-zinc-500 text-xs font-medium">
            <Calendar className="h-3 w-3" />
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </div>
        </div>
        <button 
          onClick={logout}
          className="p-2 rounded-full hover:bg-zinc-100 text-zinc-500 transition-colors"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </header>

      <main className="px-6 mt-8 space-y-6">
        {/* Main Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative overflow-hidden rounded-3xl bg-zinc-900 p-8 text-white shadow-xl shadow-zinc-200"
        >
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-zinc-400 text-sm font-medium uppercase tracking-wider">
              <Flame className="h-4 w-4 text-orange-500" />
              Today&apos;s Intake
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-6xl font-bold tracking-tight">{totalCalories}</span>
              <span className="text-zinc-400 font-medium">kcal</span>
            </div>
            
            <div className="mt-8 flex items-center gap-4">
              <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((totalCalories / calorieGoal) * 100, 100)}%` }}
                  className={`h-full ${totalCalories > calorieGoal ? 'bg-red-500' : 'bg-emerald-500'}`}
                />
              </div>
              <span className="text-xs font-medium text-zinc-400">
                Goal: {isEditingGoal ? (
                  <input
                    type="number"
                    value={tempGoal}
                    onChange={(e) => setTempGoal(e.target.value)}
                    onBlur={handleGoalBlur}
                    onKeyDown={handleGoalKeyDown}
                    className="w-16 bg-transparent border-b border-zinc-400 text-zinc-400 outline-none text-right"
                    autoFocus
                  />
                ) : (
                  <span 
                    onClick={handleGoalClick}
                    className="cursor-pointer font-bold text-emerald-400 hover:text-emerald-300 hover:underline transition-all duration-200"
                  >
                    {calorieGoal}
                  </span>
                )}
              </span>
            </div>
          </div>
          
          {/* Decorative background element */}
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-500/10 blur-3xl" />
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-zinc-100 shadow-sm">
            <TrendingUp className={`h-5 w-5 mb-2 ${totalCalories > calorieGoal ? 'text-red-500' : 'text-emerald-500'}`} />
            <div className="text-zinc-500 text-xs font-medium uppercase">
              {totalCalories > calorieGoal ? 'Exceeded' : 'Remaining'}
            </div>
            <div className={`text-xl font-bold ${totalCalories > calorieGoal ? 'text-red-600' : 'text-zinc-900'}`}>
              {totalCalories > calorieGoal ? `+${totalCalories - calorieGoal}` : calorieGoal - totalCalories}
            </div>
            <div className="text-xs text-zinc-400 mt-1">
              {recentMeals.length} meal{recentMeals.length !== 1 ? 's' : ''} today
            </div>
          </div>
          <Link href="/weekly" className="block">
            <div className="bg-white p-5 rounded-2xl border border-zinc-100 shadow-sm hover:border-emerald-200 hover:shadow-emerald-100 transition-all duration-200 cursor-pointer group">
              <div className="h-5 w-5 flex items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-2 group-hover:bg-emerald-200 transition-colors">
                <BarChart3 className="h-3.5 w-3.5" />
              </div>
              <div className="text-zinc-500 text-xs font-medium uppercase">Weekly Avg</div>
              <div className="text-xl font-bold text-zinc-900">
                {weeklyAvg !== null ? weeklyAvg.toLocaleString() : '0'}
              </div>
              <div className="text-xs text-emerald-600 mt-1 font-medium group-hover:underline">
                View details →
              </div>
            </div>
          </Link>
        </div>

        {/* Macro Breakdown */}
        {(totalProtein > 0 || totalCarbs > 0 || totalFat > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-5 rounded-2xl border border-zinc-100 shadow-sm space-y-4"
          >
            <h3 className="font-display text-base font-bold text-zinc-900">Macros Today</h3>
            <div className="space-y-3">
              {/* Protein */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Wheat className="h-4 w-4 text-amber-500" />
                    <span className="font-medium text-zinc-700">Protein</span>
                  </div>
                  <span className="font-semibold text-zinc-900">{totalProtein}g</span>
                </div>
                <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((totalProtein / 100) * 100, 100)}%` }}
                    className="h-full bg-amber-500 rounded-full"
                  />
                </div>
              </div>
              {/* Carbs */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Cookie className="h-4 w-4 text-orange-500" />
                    <span className="font-medium text-zinc-700">Carbs</span>
                  </div>
                  <span className="font-semibold text-zinc-900">{totalCarbs}g</span>
                </div>
                <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((totalCarbs / 100) * 100, 100)}%` }}
                    className="h-full bg-orange-500 rounded-full"
                  />
                </div>
              </div>
              {/* Fat */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <ChefHat className="h-4 w-4 text-sky-500" />
                    <span className="font-medium text-zinc-700">Fat</span>
                  </div>
                  <span className="font-semibold text-zinc-900">{totalFat}g</span>
                </div>
                <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((totalFat / 100) * 100, 100)}%` }}
                    className="h-full bg-sky-500 rounded-full"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Recent Meals */}
        <div className="space-y-4">
          <h3 className="font-display text-lg font-bold text-zinc-900">Recent Meals</h3>
          <div className="space-y-3">
            {recentMeals.length > 0 ? (
              recentMeals.map((meal) => (
                <div key={meal.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-zinc-100">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-zinc-50 flex items-center justify-center">
                      <Flame className="h-5 w-5 text-zinc-400" />
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900">{meal.foodName}</div>
                      <div className="text-xs text-zinc-500">
                        {new Date(meal.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                  <div className="font-bold text-zinc-900">{meal.calorieAmount} kcal</div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-zinc-500">
                <Flame className="h-12 w-12 mx-auto mb-3 text-zinc-300" />
                <p>No meals recorded today</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-20 left-0 right-0 px-6 flex justify-center">
        <Link href="/add" className="w-full max-w-md">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-4 font-bold text-white shadow-lg shadow-emerald-200 transition-all hover:bg-emerald-700"
          >
            <Plus className="h-6 w-6" />
            Add New Entry
          </motion.button>
        </Link>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-zinc-100 px-6 py-3">
        <div className="max-w-md mx-auto flex items-center justify-around">
          <Link
            href="/dashboard"
            className="flex flex-col items-center gap-1 text-emerald-600"
          >
            <Flame className="h-5 w-5" />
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
            className="flex flex-col items-center gap-1 text-zinc-400 hover:text-zinc-900 transition-colors"
          >
            <UtensilsCrossed className="h-5 w-5" />
            <span className="text-[10px] font-medium">Meal</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
