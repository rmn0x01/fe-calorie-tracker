'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import { motion } from 'motion/react';
import { ArrowLeft, Flame, TrendingUp, Award, Calendar, Target, ChevronLeft, ChevronRight, UtensilsCrossed, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface DayData {
  date: string;
  dayLabel: string;
  fullDate: string;
  totalCalories: number;
  meals: any[];
  isToday: boolean;
}

export default function WeeklyPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [days, setDays] = useState<DayData[]>([]);
  const [calorieGoal, setCalorieGoal] = useState<number>(2000);
  const [weeklyAvg, setWeeklyAvg] = useState<number>(0);
  const [weeklyTotal, setWeeklyTotal] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [weekOffset, setWeekOffset] = useState(0);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [weekStartStr, setWeekStartStr] = useState('');
  const [weekEndStr, setWeekEndStr] = useState('');

  const fetchWeeklyData = async () => {
    try {
      const userResponse = await apiFetch('/user-management/my');
      const goal = userResponse.calorieGoal || 2000;
      setCalorieGoal(goal);

      // Calculate week range based on offset (0 = current week, -1 = last week, etc.)
      const now = new Date();
      const dayOfWeek = now.getDay(); // 0 = Sunday
      const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Monday of current week

      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() + mondayOffset + weekOffset * 7);
      weekStart.setHours(0, 0, 0, 0);

      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);

      const startDateStr = weekStart.toISOString().split('T')[0];
      const endDateStr = weekEnd.toISOString().split('T')[0];
      setWeekStartStr(startDateStr);
      setWeekEndStr(endDateStr);

      // Reset AI analysis when week changes
      setAiAnalysis(null);

      // Fetch entries filtered by date range
      const entriesResponse = await apiFetch(`/calorie-entry?startDate=${startDateStr}&endDate=${endDateStr}`);
      const allEntries = entriesResponse.data || [];

      const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

      const weekDays: DayData[] = [];
      let total = 0;

      for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(weekStart.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];

        const dayMeals = allEntries.filter((e: any) =>
          e.createdAt.startsWith(dateStr)
        );

        const dayCalories = dayMeals.reduce((sum: number, m: any) => sum + m.calorieAmount, 0);
        total += dayCalories;

        const today = new Date();
        const isToday =
          date.getDate() === today.getDate() &&
          date.getMonth() === today.getMonth() &&
          date.getFullYear() === today.getFullYear();

        weekDays.push({
          date: dateStr,
          dayLabel: dayLabels[date.getDay()],
          fullDate: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          totalCalories: dayCalories,
          meals: dayMeals,
          isToday,
        });
      }

      setDays(weekDays);
      setWeeklyTotal(total);
      setWeeklyAvg(Math.round(total / 7));
    } catch (err) {
      console.error('Failed to fetch weekly data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user) {
      fetchWeeklyData();
    }
  }, [authLoading, user, weekOffset]);

  const navigateWeek = (direction: number) => {
    setWeekOffset(prev => prev + direction);
    setIsLoading(true);
  };

  const handleAiAnalyze = async () => {
    if (!weekStartStr || !weekEndStr) return;
    setIsAnalyzing(true);
    try {
      const response = await apiFetch(`/calorie-entry/analyze-weekly?startDate=${weekStartStr}&endDate=${weekEndStr}`);
      setAiAnalysis(response.data);
    } catch (err) {
      console.error('AI analysis failed:', err);
      setAiAnalysis('Failed to generate analysis. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Stats calculations
  const daysOnTrack = days.filter(d => d.totalCalories <= calorieGoal && d.totalCalories > 0).length;
  const bestDay = days.length > 0
    ? days.reduce((best, d) => {
        if (d.totalCalories === 0) return best;
        if (!best) return d;
        const bestDiff = Math.abs(best.totalCalories - calorieGoal);
        const currentDiff = Math.abs(d.totalCalories - calorieGoal);
        return currentDiff < bestDiff ? d : best;
      }, null as DayData | null)
    : null;
  const worstDay = days.length > 0
    ? days.reduce((worst, d) => {
        if (d.totalCalories === 0) return worst;
        if (!worst) return d;
        return d.totalCalories > worst.totalCalories ? d : worst;
      }, null as DayData | null)
    : null;

  // Week label
  const weekStartDate = days.length > 0 ? days[0]?.fullDate : '';
  const weekEndDate = days.length > 0 ? days[6]?.fullDate : '';

  if (authLoading || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  const maxCalories = Math.max(...days.map(d => d.totalCalories), calorieGoal);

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
              <h1 className="font-display text-xl font-bold text-zinc-900">Weekly Overview</h1>
              <div className="flex items-center gap-1 text-zinc-500 text-xs font-medium">
                <Calendar className="h-3 w-3" />
                {weekStartDate} — {weekEndDate}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="px-6 mt-6 space-y-6">
        {/* Week Navigation */}
        <div className="flex items-center justify-between bg-white rounded-2xl border border-zinc-100 shadow-sm p-3">
          <button
            onClick={() => navigateWeek(-1)}
            className="p-2 rounded-xl hover:bg-zinc-100 text-zinc-500 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="font-semibold text-zinc-700 text-sm">
            {weekOffset === 0 ? 'This Week' : weekOffset === -1 ? 'Last Week' : `${Math.abs(weekOffset)} weeks ago`}
          </span>
          <button
            onClick={() => navigateWeek(1)}
            disabled={weekOffset >= 0}
            className={`p-2 rounded-xl transition-colors ${
              weekOffset >= 0 ? 'text-zinc-200 cursor-not-allowed' : 'hover:bg-zinc-100 text-zinc-500'
            }`}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Bar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-6">
            <Flame className="h-4 w-4 text-orange-500" />
            <h2 className="font-display text-base font-bold text-zinc-900">Daily Calories</h2>
          </div>

          {/* Chart area */}
          <div className="relative">
            {/* Goal line */}
            <div
              className="absolute left-0 right-0 border-t-2 border-dashed border-emerald-400/50 z-10"
              style={{ bottom: `${(calorieGoal / maxCalories) * 100}%` }}
            >
              <span className="absolute -top-4 right-0 text-[10px] font-medium text-emerald-500">
                Goal {calorieGoal}
              </span>
            </div>

            <div className="flex items-end justify-between gap-2 h-48 pt-2">
              {days.map((day, index) => {
                const barHeight = maxCalories > 0 ? (day.totalCalories / maxCalories) * 100 : 0;
                const exceeded = day.totalCalories > calorieGoal && calorieGoal > 0;

                return (
                  <div key={day.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    {/* Calorie label */}
                    <span className={`text-[10px] font-bold ${exceeded ? 'text-red-500' : 'text-zinc-700'}`}>
                      {day.totalCalories}
                    </span>

                    {/* Bar */}
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.max(barHeight, 2)}%` }}
                      transition={{ duration: 0.6, delay: index * 0.08, ease: 'easeOut' }}
                      className={`w-full max-w-[36px] rounded-lg relative ${
                        day.isToday ? 'ring-2 ring-zinc-900 ring-offset-2' : ''
                      } ${
                        day.totalCalories === 0
                          ? 'bg-zinc-100'
                          : exceeded
                          ? 'bg-red-400'
                          : 'bg-emerald-400'
                      }`}
                    />

                    {/* Day label */}
                    <div className="text-center">
                      <div className={`text-xs font-semibold ${day.isToday ? 'text-zinc-900' : 'text-zinc-500'}`}>
                        {day.dayLabel}
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        {day.fullDate.split(' ')[1]}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-4 text-xs text-zinc-500 justify-center">
            <div className="flex items-center gap-1.5">
              <div className="h-3 w-3 rounded bg-emerald-400" />
              <span>On track</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-3 w-3 rounded bg-red-400" />
              <span>Exceeded</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-3 w-3 rounded bg-zinc-100" />
              <span>No entries</span>
            </div>
          </div>
        </motion.div>

        {/* Weekly Stats Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          <h3 className="font-display text-base font-bold text-zinc-900">Summary</h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm">
              <TrendingUp className="h-4 w-4 text-emerald-500 mb-1" />
              <div className="text-zinc-500 text-[10px] font-medium uppercase">Weekly Avg</div>
              <div className="text-lg font-bold text-zinc-900">{weeklyAvg.toLocaleString()}</div>
              <div className="text-[10px] text-zinc-400">kcal / day</div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm">
              <Flame className="h-4 w-4 text-orange-500 mb-1" />
              <div className="text-zinc-500 text-[10px] font-medium uppercase">Weekly Total</div>
              <div className="text-lg font-bold text-zinc-900">{weeklyTotal.toLocaleString()}</div>
              <div className="text-[10px] text-zinc-400">kcal</div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm">
              <Award className="h-4 w-4 text-amber-500 mb-1" />
              <div className="text-zinc-500 text-[10px] font-medium uppercase">Best Day</div>
              <div className="text-lg font-bold text-zinc-900">
                {bestDay ? bestDay.dayLabel : '—'}
              </div>
              <div className="text-[10px] text-zinc-400">
                {bestDay ? `${bestDay.totalCalories} kcal` : 'No data'}
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm">
              <Target className="h-4 w-4 text-emerald-500 mb-1" />
              <div className="text-zinc-500 text-[10px] font-medium uppercase">Days On Track</div>
              <div className="text-lg font-bold text-zinc-900">{daysOnTrack}</div>
              <div className="text-[10px] text-zinc-400">out of 7 days</div>
            </div>
          </div>
        </motion.div>

        {/* AI Analyze */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {aiAnalysis ? (
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-5 rounded-2xl border border-emerald-100 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                <h3 className="font-display text-sm font-bold text-emerald-800">AI Analysis</h3>
              </div>
              <p className="text-sm text-emerald-900 leading-relaxed whitespace-pre-line">
                {aiAnalysis.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
                  part.startsWith('**') && part.endsWith('**')
                    ? <strong key={i} className="font-bold text-emerald-950">{part.slice(2, -2)}</strong>
                    : part
                )}
              </p>
            </div>
          ) : (
            <button
              onClick={handleAiAnalyze}
              disabled={isAnalyzing}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-zinc-300 disabled:to-zinc-300 text-white font-semibold text-sm py-3 px-4 rounded-2xl transition-all shadow-sm"
            >
              <Sparkles className="h-4 w-4" />
              {isAnalyzing ? 'Analyzing...' : 'AI Analyze'}
            </button>
          )}
        </motion.div>

        {/* Day Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-4"
        >
          <h3 className="font-display text-base font-bold text-zinc-900">Day Breakdown</h3>
          <div className="space-y-2">
            {days.map((day, index) => (
              <motion.div
                key={day.date}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.05 }}
                className="bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold text-sm ${day.isToday ? 'text-zinc-900' : 'text-zinc-700'}`}>
                      {day.dayLabel}, {day.fullDate}
                    </span>
                    {day.isToday && (
                      <span className="text-[10px] font-bold uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        Today
                      </span>
                    )}
                  </div>
                  <span className={`font-bold text-sm ${day.totalCalories > calorieGoal ? 'text-red-600' : 'text-zinc-900'}`}>
                    {day.totalCalories} kcal
                  </span>
                </div>
                <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((day.totalCalories / calorieGoal) * 100, 100)}%` }}
                    transition={{ duration: 0.8, delay: 0.6 + index * 0.05 }}
                    className={`h-full rounded-full ${
                      day.totalCalories === 0
                        ? 'bg-zinc-200'
                        : day.totalCalories > calorieGoal
                        ? 'bg-red-400'
                        : 'bg-emerald-400'
                    }`}
                  />
                </div>
                {day.meals.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {day.meals.slice(0, 3).map((meal: any) => (
                      <span
                        key={meal.id}
                        className="text-[10px] bg-zinc-50 text-zinc-500 px-2 py-0.5 rounded-full"
                      >
                        {meal.foodName} ({meal.calorieAmount})
                      </span>
                    ))}
                    {day.meals.length > 3 && (
                      <span className="text-[10px] text-zinc-400">
                        +{day.meals.length - 3} more
                      </span>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-zinc-100 px-6 py-3">
        <div className="max-w-md mx-auto flex items-center justify-around">
          <Link
            href="/dashboard"
            className="flex flex-col items-center gap-1 text-zinc-400 hover:text-zinc-900 transition-colors"
          >
            <Flame className="h-5 w-5" />
            <span className="text-[10px] font-medium">Today</span>
          </Link>
          <Link
            href="/weekly"
            className="flex flex-col items-center gap-1 text-emerald-600"
          >
            <BarChartIcon className="h-5 w-5" />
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

function BarChartIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="3" y="12" width="4" height="8" rx="1" />
      <rect x="10" y="6" width="4" height="14" rx="1" />
      <rect x="17" y="9" width="4" height="11" rx="1" />
    </svg>
  );
}
