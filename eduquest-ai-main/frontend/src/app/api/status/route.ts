import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';

export async function GET() {
  let isMongo = false;
  try {
    await dbConnect();
    isMongo = true;
  } catch (e) {
    isMongo = false;
  }

  return NextResponse.json({
    database: isMongo ? 'MongoDB' : 'Local JSON DB',
    isOfflineMode: !isMongo
  });
}
