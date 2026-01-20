import { NextResponse } from 'next/server';
import { summarizeReviews } from '@/lib/services/reviews-analysis';

export async function GET(request: Request) {
  console.log('hit GET /api/openai-summary');
  try {
    const summary = await summarizeReviews();
    return NextResponse.json({ summary });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to summarize' }, { status: 500 });
  }
}
