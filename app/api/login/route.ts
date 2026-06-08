import { NextResponse } from 'next/server';

// Initialize shared mock users if not already done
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

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    const users = (global as any).mockUsers as Array<any>;
    const user = users.find((u: any) => u.email === email && u.password === password);

    if (!user) {
      return NextResponse.json(
        { error: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // In a real app, this would be a JWT or session token
    const token = 'mock-token-123';

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json({
      data: {
        token,
        user: userWithoutPassword
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'SERVER_ERROR', message: 'Something went wrong' },
      { status: 500 }
    );
  }
}
