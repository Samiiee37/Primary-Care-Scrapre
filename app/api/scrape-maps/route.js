import { scrapeGoogleMaps } from '@/scraper/scrape-google-maps';
import { connectDB } from '@/lib/mongodb';
import Centre from '@/lib/models/Centre';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { state, city, country } = await request.json();

    if (!state) {
      return NextResponse.json(
        { success: false, error: 'State is required' },
        { status: 400 }
      );
    }

    const data = await scrapeGoogleMaps({ state, city, country });

    await connectDB();
    let saved = 0;

    for (const centre of data) {
      if (!centre.name) continue;
      await Centre.findOneAndUpdate(
        { name: centre.name, address: centre.address },
        { ...centre, state },
        { upsert: true, returnDocument: 'after' }
      );
      saved++;
    }

    return NextResponse.json({
      success: true,
      scraped: data.length,
      saved,
    });

  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}