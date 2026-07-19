import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { localDb } from '@/lib/local-db';

export async function GET(req: Request) {
  try {
    const token = req.headers.get('cookie')?.split('auth_token=')[1]?.split(';')[0];

    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');

    let user: any = null;

    try {
      await dbConnect();
      user = await User.findById(decoded.userId).select('-password');
    } catch (dbErr) {
      console.warn("MongoDB offline, retrieving user from localDb fallback:", dbErr);
      const db = localDb.read();
      const localUser = (db.users || []).find((u: any) => (u.id === decoded.userId || u._id === decoded.userId || u.email === decoded.email));
      if (localUser) {
        const { password, ...userWithoutPassword } = localUser;
        user = userWithoutPassword;
      } else if (decoded.email) {
        user = { id: decoded.userId, email: decoded.email, name: decoded.email.split('@')[0] };
      }
    }

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }
}
