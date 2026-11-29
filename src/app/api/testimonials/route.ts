import { desc, eq } from 'drizzle-orm';
import { db } from '../../../lib/db';
import { testimonials } from '../../../lib/db/schema';

export async function GET() {
  if (!process.env.DATABASE_URL) return Response.json({ testimonials: [] });
  const rows = await db.select({ id: testimonials.id, name: testimonials.name, country: testimonials.country, rating: testimonials.rating, message: testimonials.message, language: testimonials.language })
    .from(testimonials)
    .where(eq(testimonials.status, 'approved'))
    .orderBy(desc(testimonials.createdAt));
  return Response.json({ testimonials: rows });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) return Response.json({ error: 'Database is not configured' }, { status: 503 });
  if (!body || typeof body !== 'object') return Response.json({ error: 'Invalid review' }, { status: 400 });
  const { name, message, rating, language } = body as Record<string, unknown>;
  if (typeof name !== 'string' || name.trim().length < 1 || name.trim().length > 100) {
    return Response.json({ error: 'Name must contain 1–100 characters' }, { status: 400 });
  }
  if (typeof message !== 'string' || message.trim().length < 1 || message.trim().length > 5000) {
    return Response.json({ error: 'Review must contain 1–5000 characters' }, { status: 400 });
  }
  if (!Number.isInteger(rating) || Number(rating) < 1 || Number(rating) > 5) {
    return Response.json({ error: 'Rating must be an integer from 1 to 5' }, { status: 400 });
  }
  if (language !== undefined && language !== 'en' && language !== 'ru') return Response.json({ error: 'Language must be en or ru' }, { status: 400 });
  const [saved] = await db.insert(testimonials).values({ name: name.trim(), message: message.trim(), rating: Number(rating), language: language === 'ru' ? 'ru' : 'en', status: 'pending' }).returning({ id: testimonials.id });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
  if (token && adminChatId) {
    try {
      const notification = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          chat_id: adminChatId,
          text: `Review baru menunggu persetujuan\nNama: ${name.trim()}\nRating: ${'★'.repeat(Number(rating))}\nBahasa: ${language === 'ru' ? 'RU' : 'EN'}\n\n${message.trim().slice(0, 3300)}`,
          reply_markup: { inline_keyboard: [[{ text: '✅ Approve', callback_data: `review:approve:${saved.id}` }, { text: '❌ Reject', callback_data: `review:reject:${saved.id}` }]] },
        }),
      });
      if (!notification.ok) console.error('Telegram review notification failed:', notification.status);
    } catch (error) {
      console.error('Telegram review notification request failed:', error);
    }
  }
  return Response.json({ id: saved.id, status: 'pending' }, { status: 201 });
}
