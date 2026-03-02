import { NextResponse } from 'next/server';

// This is a mock implementation to match the OpenAPI spec
// In a real scenario, this would use a database
const entries: any[] = [];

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
      notes: body.notes,
      createdAt: new Date().toISOString(),
    };
    
    // We'll use a global variable to persist across requests in this dev session
    // Note: This is hacky but works for a single-user demo in Next.js dev server
    if (!(global as any).mockEntries) (global as any).mockEntries = [];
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

  const path = new URL(request.url).pathname;
  
  if (path.endsWith('/calories-today')) {
    const mockEntries = (global as any).mockEntries || [];
    const today = new Date().toISOString().split('T')[0];
    
    const total = mockEntries
      .filter((e: any) => e.createdAt.startsWith(today))
      .reduce((sum: number, e: any) => sum + e.calorieAmount, 0);

    return NextResponse.json({
      data: { totalCalories: total }
    });
  }

  return NextResponse.json({ data: (global as any).mockEntries || [] });
}
