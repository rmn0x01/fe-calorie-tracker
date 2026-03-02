import { NextResponse } from 'next/server';

// Mock database in memory (will reset on server restart)
const users = [
  {
    id: '1',
    email: 'test@example.com',
    password: 'password123',
    firstName: 'John',
    lastName: 'Doe',
  }
];

const entries: any[] = [];

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    const user = users.find(u => u.email === email && u.password === password);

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
