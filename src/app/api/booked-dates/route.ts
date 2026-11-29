import { and, gte, lte, eq } from 'drizzle-orm';
import { db } from '../../../lib/db';
import { bookedDates } from '../../../lib/db/schema';

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) return Response.json({ dates: [] });
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('from');
  const to = searchParams.get('to');

  if (!from || !to || !/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) {
    return Response.json({ error: 'from and to must use YYYY-MM-DD' }, { status: 400 });
  }

  const rows = await db.select({ date: bookedDates.date, tourSlug: bookedDates.tourSlug })
    .from(bookedDates)
    .where(and(eq(bookedDates.status, 'booked'), gte(bookedDates.date, from), lte(bookedDates.date, to)));

  return Response.json({ dates: rows });
}
