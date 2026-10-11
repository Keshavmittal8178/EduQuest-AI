import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { localDb } from '@/lib/local-db';

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
      await dbConnect();

      // Check if user already exists
      const userExists = await User.findOne({ email });
      if (userExists) {
        return NextResponse.json({ error: 'User already exists' }, { status: 400 });
      }

      // Create user
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
      });

      return NextResponse.json({ message: 'User registered successfully', userId: user._id }, { status: 201 });
    } catch (dbErr) {
      console.warn("MongoDB connection failed, falling back to localDb:", dbErr);
      const db = localDb.read();
      if (!db.users) db.users = [];
      const userExists = db.users.find((u: any) => u.email === email);
      if (userExists) {
        return NextResponse.json({ error: 'User already exists' }, { status: 400 });
      }
      const newUser = { id: Math.random().toString(36).substr(2, 9), name: name || email.split('@')[0], email, password: hashedPassword };
      db.users.push(newUser);
      localDb.write(db);
      return NextResponse.json({ message: 'User registered successfully (Local DB)', userId: newUser.id }, { status: 201 });
    }
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

