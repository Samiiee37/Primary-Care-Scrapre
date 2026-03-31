import { connectDB } from '@/lib/mongodb';
import Centre from '@/lib/models/Centre';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);

    const search = searchParams.get('search') || '';
    const state  = searchParams.get('state')  || '';
    const source = searchParams.get('source') || '';

    const query = {};
    if (search) query.name = { $regex: search, $options: 'i' };
    if (state)  query.state = state;
    if (source) query.source = source;

    const centres = await Centre.find(query).limit(500).lean();

    return NextResponse.json({ success: true, data: centres });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}