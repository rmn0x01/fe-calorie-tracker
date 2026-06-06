import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const mockEntries = (global as any).mockEntries || [];
  
  // Get dates for the last 7 days
  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  const sevenDaysAgoStr = sevenDaysAgo.toISOString().split('T')[0];

  // Filter entries from the last 7 days
  const weeklyEntries = mockEntries.filter((e: any) => {
    const entryDate = e.createdAt.split('T')[0];
    return entryDate >= sevenDaysAgoStr;
  });

  // Calculate daily totals
  const dailyTotals: Record<string, number> = {};
  for (let i = 0; i < 7; i++) {
    const date = new Date(sevenDaysAgo);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    dailyTotals[dateStr] = 0;
  }

  weeklyEntries.forEach((e: any) => {
    const dateStr = e.createdAt.split('T')[0];
    if (dailyTotals[dateStr] !== undefined) {
      dailyTotals[dateStr] += e.calorieAmount;
    }
  });

  const totalCalories = Object.values(dailyTotals).reduce((sum: number, val) => sum + (val as number), 0);
  const avgCalories = totalCalories > 0 ? Math.round(totalCalories / 7) : 0;

  return NextResponse.json({
    data: {
      avg_calories_weekly: avgCalories,
      total_calories_weekly: totalCalories,
      daily_totals: dailyTotals,
    }
  });
}
