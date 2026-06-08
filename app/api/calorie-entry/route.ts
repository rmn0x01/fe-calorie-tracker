import { NextResponse } from 'next/server';

// Initialize shared mock entries if not already done
if (!(global as any).mockEntries) (global as any).mockEntries = [];

export async function POST(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const entry = {
      id: Math.random().toString(36).substr(2, 9),
      userId: '1',
      foodName: body.foodName,
      calorieAmount: body.calorieAmount,
      protein: body.protein || null,
      carbs: body.carbs || null,
      fat: body.fat || null,
      quantity: body.quantity || null,
      unit: body.unit || null,
      mealType: body.mealType || null,
      notes: body.notes || null,
      createdAt: new Date().toISOString(),
    };
    
    (global as any).mockEntries.push(entry);

    return NextResponse.json({ data: entry }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'BAD_REQUEST' }, { status: 400 });
  }
}

export async function GET(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const dateFilter = searchParams.get('dateFilter');
  const days = searchParams.get('days');

  let entries = (global as any).mockEntries || [];

  // Filter by specific date
  if (dateFilter) {
    entries = entries.filter((e: any) => e.createdAt.startsWith(dateFilter));
  }

  // Filter by last N days
  if (days) {
    const numDays = parseInt(days);
    if (!isNaN(numDays) && numDays > 0) {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - (numDays - 1));
      const startDateStr = startDate.toISOString().split('T')[0];
      entries = entries.filter((e: any) => {
        const entryDate = e.createdAt.split('T')[0];
        return entryDate >= startDateStr;
      });
    }
  }

  // Sort by createdAt descending (newest first)
  entries.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return NextResponse.json({ data: entries });
}
