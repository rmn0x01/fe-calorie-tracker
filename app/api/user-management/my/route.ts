import { NextResponse } from 'next/server';

// Share the same mock users from login route.
// In a real app, this would use a database.
declare global {
  var mockUsers: Array<{
    id: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    calorieGoal?: number;
  }>;
}

// Initialize mock users if not already done
if (!(global as any).mockUsers) {
  (global as any).mockUsers = [
    {
      id: '1',
      email: 'superadmin@foo.com',
      password: 'default1337',
      firstName: 'John',
      lastName: 'Doe',
      calorieGoal: 2000,
    },
  ];
}

export async function GET(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const users = (global as any).mockUsers as Array<any>;
  // For the demo, always return the first user
  const user = users[0];

  if (!user) {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'User not found' }, { status: 404 });
  }

  const { password: _, ...userWithoutPassword } = user;

  return NextResponse.json({
    id: userWithoutPassword.id,
    email: userWithoutPassword.email,
    firstName: userWithoutPassword.firstName,
    lastName: userWithoutPassword.lastName,
    calorieGoal: userWithoutPassword.calorieGoal || 2000,
  });
}

export async function PUT(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const users = (global as any).mockUsers as Array<any>;
    const user = users[0];

    if (!user) {
      return NextResponse.json({ error: 'NOT_FOUND', message: 'User not found' }, { status: 404 });
    }

    if (body.calorieGoal !== undefined) {
      user.calorieGoal = body.calorieGoal;
    }
    if (body.firstName !== undefined) {
      user.firstName = body.firstName;
    }
    if (body.lastName !== undefined) {
      user.lastName = body.lastName;
    }

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json({
      id: userWithoutPassword.id,
      email: userWithoutPassword.email,
      firstName: userWithoutPassword.firstName,
      lastName: userWithoutPassword.lastName,
      calorieGoal: userWithoutPassword.calorieGoal || 2000,
    });
  } catch (error) {
    return NextResponse.json({ error: 'BAD_REQUEST' }, { status: 400 });
  }
}
