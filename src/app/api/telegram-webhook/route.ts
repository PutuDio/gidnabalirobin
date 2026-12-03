import { and, asc, eq, gte, lte } from 'drizzle-orm';
import { db } from '../../../lib/db';
import { bookedDates, testimonials } from '../../../lib/db/schema';

export const runtime = 'nodejs';

const maxBookRangeDays = 366;

type TelegramMessage = { chat?: { id?: number | string }; text?: string; reply_to_message?: { text?: string } };
type TelegramCallback = { id?: string; data?: string; message?: { chat?: { id?: number | string }; message_id?: number } };
type TelegramUpdate = { message?: TelegramMessage; callback_query?: TelegramCallback };

const defaultReplyKeyboard = {
  keyboard: [
    [{ text: '📅 Jadwal Bulan Ini' }, { text: '🗓️ Kalender' }],
    [{ text: 'ℹ️ Bantuan' }]
  ],
  resize_keyboard: true,
  is_persistent: true
};

function normalizeDate(raw?: string): string | null {
  if (!raw) return null;
  const clean = raw.trim().replace(/[/.]/g, '-');
  // Format YYYY-MM-DD
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(clean)) {
    const [y, m, d] = clean.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }
  // Format DD-MM-YYYY
  if (/^\d{1,2}-\d{1,2}-\d{4}$/.test(clean)) {
    const [d, m, y] = clean.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }
  return null;
}

function dateRange(from: string, to: string) {
  const start = new Date(`${from}T00:00:00Z`);
  const end = new Date(`${to}T00:00:00Z`);
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
  if (days < 1 || days > maxBookRangeDays) return null;
  return Array.from({ length: days }, (_, index) => new Date(start.getTime() + index * 86_400_000).toISOString().slice(0, 10));
}

function parseCommand(text: string) {
  const trimmed = text.trim();
  if (trimmed === '📅 Jadwal Bulan Ini') return { command: '/status', args: [] };
  if (trimmed === '🗓️ Kalender') return { command: '/cal', args: [] };
  if (trimmed === 'ℹ️ Bantuan') return { command: '/help', args: [] };

  const [cmd, ...args] = trimmed.split(/\s+/);
  let normalizedCmd = cmd.toLowerCase().split('@')[0];
  if (!normalizedCmd.startsWith('/')) {
    normalizedCmd = `/${normalizedCmd}`;
  }
  return { command: normalizedCmd, args };
}

async function telegramRequest(token: string, method: string, body: Record<string, unknown>) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!response.ok) console.error(`Telegram ${method} failed:`, response.status);
  return response;
}

async function buildCalendarKeyboard(year: number, month: number) {
  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const monthName = monthNames[month - 1];

  const from = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const to = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

  const bookedRows = await db.select({ date: bookedDates.date })
    .from(bookedDates)
    .where(and(eq(bookedDates.status, 'booked'), gte(bookedDates.date, from), lte(bookedDates.date, to)));
  const bookedSet = new Set(bookedRows.map(r => r.date));

  const prevDate = new Date(year, month - 2, 1);
  const nextDate = new Date(year, month, 1);
  const prevNav = `${prevDate.getFullYear()}-${prevDate.getMonth() + 1}`;
  const nextNav = `${nextDate.getFullYear()}-${nextDate.getMonth() + 1}`;

  const keyboard: Array<Array<{ text: string; callback_data: string }>> = [
    [
      { text: '◀️', callback_data: `cal:nav:${prevNav}` },
      { text: `${monthName} ${year}`, callback_data: 'noop' },
      { text: '▶️', callback_data: `cal:nav:${nextNav}` }
    ],
    [
      { text: 'Sen', callback_data: 'noop' },
      { text: 'Sel', callback_data: 'noop' },
      { text: 'Rab', callback_data: 'noop' },
      { text: 'Kam', callback_data: 'noop' },
      { text: 'Jum', callback_data: 'noop' },
      { text: 'Sab', callback_data: 'noop' },
      { text: 'Min', callback_data: 'noop' }
    ]
  ];

  const firstDayOfWeek = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  let currentRow: Array<{ text: string; callback_data: string }> = [];

  for (let i = 0; i < firstDayOfWeek; i++) {
    currentRow.push({ text: ' ', callback_data: 'noop' });
  }

  for (let day = 1; day <= lastDay; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isBooked = bookedSet.has(dateStr);
    const text = isBooked ? `🔴${day}` : `${day}`;
    currentRow.push({ text, callback_data: `cal:day:${dateStr}` });

    if (currentRow.length === 7) {
      keyboard.push(currentRow);
      currentRow = [];
    }
  }

  if (currentRow.length > 0) {
    while (currentRow.length < 7) {
      currentRow.push({ text: ' ', callback_data: 'noop' });
    }
    keyboard.push(currentRow);
  }

  return { monthName, year, month, keyboard };
}

async function buildStatusMonthKeyboard(year: number) {
  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const months = monthNames.map((name, index) => ({ text: name, callback_data: `status:month:${year}-${String(index + 1).padStart(2, '0')}` }));
  return {
    inline_keyboard: [
      [{ text: '◀️ Tahun sebelumnya', callback_data: `status:year:${year - 1}` }, { text: `${year}`, callback_data: 'noop' }, { text: 'Tahun berikutnya ▶️', callback_data: `status:year:${year + 1}` }],
      months.slice(0, 3),
      months.slice(3, 6),
      months.slice(6, 9),
      months.slice(9, 12),
    ],
  };
}

async function buildStatusReply(year: number, month: number) {
  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const from = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const to = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  const rows = await db.select({ date: bookedDates.date, note: bookedDates.note })
    .from(bookedDates)
    .where(and(eq(bookedDates.status, 'booked'), gte(bookedDates.date, from), lte(bookedDates.date, to)))
    .orderBy(asc(bookedDates.date));
  if (rows.length === 0) return `📋 *Jadwal Booking (${monthNames[month - 1]} ${year}):*\nBelum ada tanggal yang terbooking.`;
  const items = rows.map(r => `• \`${r.date}\`: ${r.note || 'Booked'}`).join('\n\n');
  return `📋 *Jadwal Booking (${monthNames[month - 1]} ${year}):*\n\n${items}\n\n_Total: ${rows.length} hari terbooking._`;
}
async function handleStatusCallback(token: string, adminChatId: string, callback: TelegramCallback) {
  const data = callback.data ?? '';
  const messageId = callback.message?.message_id;
  if (data.startsWith('status:year:')) {
    const year = Number(data.replace('status:year:', ''));
    const keyboard = await buildStatusMonthKeyboard(year);
    if (messageId) await telegramRequest(token, 'editMessageText', { chat_id: adminChatId, message_id: messageId, text: `📋 *Pilih bulan untuk melihat jadwal (${year}):*`, parse_mode: 'Markdown', reply_markup: keyboard });
  } else if (data.startsWith('status:month:')) {
    const [year, month] = data.replace('status:month:', '').split('-').map(Number);
    const reply = await buildStatusReply(year, month);
    if (messageId) await telegramRequest(token, 'editMessageText', { chat_id: adminChatId, message_id: messageId, text: reply, parse_mode: 'Markdown', reply_markup: { inline_keyboard: [[{ text: '🔙 Pilih bulan lain', callback_data: `status:year:${year}` }]] } });
  }
  if (callback.id) await telegramRequest(token, 'answerCallbackQuery', { callback_query_id: callback.id });
}

async function handleCalendarCallback(token: string, adminChatId: string, callback: TelegramCallback) {
  const data = callback.data ?? '';
  const messageId = callback.message?.message_id;

  if (data === 'noop') {
    if (callback.id) await telegramRequest(token, 'answerCallbackQuery', { callback_query_id: callback.id });
    return;
  }

  if (data.startsWith('cal:nav:')) {
    const parts = data.replace('cal:nav:', '').split('-');
    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const cal = await buildCalendarKeyboard(year, month);
    if (messageId) {
      await telegramRequest(token, 'editMessageText', {
        chat_id: adminChatId,
        message_id: messageId,
        text: `🗓️ *Kalender Jadwal (${cal.monthName} ${cal.year})*\n🔴 = Sudah Terisi (Booked)\n_Klik tanggal untuk aksi booking:_`,
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: cal.keyboard }
      });
    }
    if (callback.id) await telegramRequest(token, 'answerCallbackQuery', { callback_query_id: callback.id });
    return;
  }

  if (data.startsWith('cal:day:')) {
    const dateStr = data.replace('cal:day:', '');
    const [existing] = await db.select().from(bookedDates).where(and(eq(bookedDates.date, dateStr), eq(bookedDates.status, 'booked'))).limit(1);
    const parts = dateStr.split('-');
    const navBack = `${Number(parts[0])}-${Number(parts[1])}`;

    if (existing) {
      if (messageId) {
        await telegramRequest(token, 'editMessageText', {
          chat_id: adminChatId,
          message_id: messageId,
          text: `📅 *Tanggal:* \`${dateStr}\`\n📌 *Status:* 🔴 BOOKED\n📝 *Catatan:* ${existing.note || '-'}\n\n_Pilih aksi:_`,
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [
              [{ text: '🟢 Batalkan Booking (UNBOOK)', callback_data: `cal:unbook:${dateStr}` }],
              [{ text: '✍️ Ubah Catatan', callback_data: `cal:prompt:${dateStr}` }],
              [{ text: '🔙 Kembali ke Kalender', callback_data: `cal:nav:${navBack}` }]
            ]
          }
        });
      }
    } else {
      if (messageId) {
        await telegramRequest(token, 'editMessageText', {
          chat_id: adminChatId,
          message_id: messageId,
          text: `📅 *Tanggal:* \`${dateStr}\`\n📌 *Status:* 🟢 KOSONG / TERSEDIA\n\n_Pilih aksi:_`,
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [
              [{ text: '⚡ Book Cepat (Instan)', callback_data: `cal:book:${dateStr}` }],
              [{ text: '✍️ Book + Ketik Catatan', callback_data: `cal:prompt:${dateStr}` }],
              [{ text: '🔙 Kembali ke Kalender', callback_data: `cal:nav:${navBack}` }]
            ]
          }
        });
      }
    }
    if (callback.id) await telegramRequest(token, 'answerCallbackQuery', { callback_query_id: callback.id });
    return;
  }
  if (data.startsWith('cal:prompt:')) {
    const dateStr = data.replace('cal:prompt:', '');
    if (callback.id) await telegramRequest(token, 'answerCallbackQuery', { callback_query_id: callback.id });
    await telegramRequest(token, 'sendMessage', {
      chat_id: adminChatId,
      text: `✍️ *Catatan Booking:* \`${dateStr}\`\n\nSilakan ketik catatan Anda untuk tanggal ini (misal: nama tamu, jam cek-in, nama tur):`,
      parse_mode: 'Markdown',
      reply_markup: {
        force_reply: true,
        selective: true,
        input_field_placeholder: 'Contoh: Cekin Canggu jam 12'
      }
    });
    return;
  }


  if (data.startsWith('cal:book:')) {
    const dateStr = data.replace('cal:book:', '');
    await db.delete(bookedDates).where(eq(bookedDates.date, dateStr));
    await db.insert(bookedDates).values({ date: dateStr, status: 'booked', note: 'Via Kalender Telegram' });
    if (callback.id) await telegramRequest(token, 'answerCallbackQuery', { callback_query_id: callback.id, text: `✅ ${dateStr} ditandai BOOKED!` });

    const parts = dateStr.split('-');
    const cal = await buildCalendarKeyboard(Number(parts[0]), Number(parts[1]));
    if (messageId) {
      await telegramRequest(token, 'editMessageText', {
        chat_id: adminChatId,
        message_id: messageId,
        text: `🗓️ *Kalender Jadwal (${cal.monthName} ${cal.year})*\n🔴 = Sudah Terisi (Booked)\n_Klik tanggal untuk aksi booking:_`,
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: cal.keyboard }
      });
    }
    return;
  }

  if (data.startsWith('cal:unbook:')) {
    const dateStr = data.replace('cal:unbook:', '');
    await db.delete(bookedDates).where(eq(bookedDates.date, dateStr));
    if (callback.id) await telegramRequest(token, 'answerCallbackQuery', { callback_query_id: callback.id, text: `✅ Booking ${dateStr} dibatalkan!` });

    const parts = dateStr.split('-');
    const cal = await buildCalendarKeyboard(Number(parts[0]), Number(parts[1]));
    if (messageId) {
      await telegramRequest(token, 'editMessageText', {
        chat_id: adminChatId,
        message_id: messageId,
        text: `🗓️ *Kalender Jadwal (${cal.monthName} ${cal.year})*\n🔴 = Sudah Terisi (Booked)\n_Klik tanggal untuk aksi booking:_`,
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: cal.keyboard }
      });
    }
  }
}

async function handleReviewCallback(token: string, adminChatId: string, callback: TelegramCallback) {
  const callbackChatId = callback.message?.chat?.id;
  if (!callback.id || callbackChatId === undefined || String(callbackChatId) !== adminChatId) return;
  const match = /^review:(approve|reject):(\d+)$/.exec(callback.data ?? '');
  if (!match) return;
  const status = match[1] === 'approve' ? 'approved' : 'rejected';
  const reviewId = Number(match[2]);
  const [updated] = await db.update(testimonials).set({ status }).where(and(eq(testimonials.id, reviewId), eq(testimonials.status, 'pending'))).returning({ id: testimonials.id });
  await telegramRequest(token, 'answerCallbackQuery', { callback_query_id: callback.id, text: updated ? `Review ${status}.` : 'Review sudah diproses atau tidak ditemukan.' });
  if (updated && callback.message?.message_id) await telegramRequest(token, 'editMessageReplyMarkup', { chat_id: adminChatId, message_id: callback.message.message_id, reply_markup: { inline_keyboard: [] } });
}

export async function POST(request: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!token || !adminChatId || !webhookSecret || !process.env.DATABASE_URL) return Response.json({ error: 'Database or Telegram is not configured' }, { status: 503 });
  if (request.headers.get('x-telegram-bot-api-secret-token') !== webhookSecret) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  let update: TelegramUpdate;
  try {
    update = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (update.callback_query) {
    const data = update.callback_query.data ?? '';
    if (data.startsWith('cal:') || data === 'noop') {
      await handleCalendarCallback(token, adminChatId, update.callback_query);
    } else if (data.startsWith('status:')) {
      await handleStatusCallback(token, adminChatId, update.callback_query);
    } else {
      await handleReviewCallback(token, adminChatId, update.callback_query);
    }
    return Response.json({ ok: true });
  }

  const message = update.message;
  const chatId = message?.chat?.id;
  if (chatId === undefined || String(chatId) !== adminChatId || !message?.text) return Response.json({ ok: true });
  const rawText = message.text.trim();
  const replyToText = message.reply_to_message?.text ?? '';
  const promptMatch = /Catatan Booking:\s*`?(\d{4}-\d{2}-\d{2})`?/.exec(replyToText);

  if (rawText === '📅 Jadwal Bulan Ini') {
    const now = new Date();
    await telegramRequest(token, 'sendMessage', {
      chat_id: adminChatId,
      text: `📋 *Pilih bulan untuk melihat jadwal (${now.getFullYear()}):*`,
      parse_mode: 'Markdown',
      reply_markup: await buildStatusMonthKeyboard(now.getFullYear()),
    });
    return Response.json({ ok: true });
  }

  if (promptMatch && !rawText.startsWith('/') && !['🗓️ Kalender', 'ℹ️ Bantuan'].includes(rawText)) {
    const targetDate = promptMatch[1];
    const note = rawText || 'Booked';
    await db.delete(bookedDates).where(eq(bookedDates.date, targetDate));
    await db.insert(bookedDates).values({ date: targetDate, status: 'booked', note });
    await telegramRequest(token, 'sendMessage', {
      chat_id: adminChatId,
      text: `✅ *Tanggal Berhasil Ditandai BOOKED!*\n📅 *Tanggal:* \`${targetDate}\`\n📝 *Catatan:* ${note}`,
      parse_mode: 'Markdown',
      reply_markup: defaultReplyKeyboard,
    });
    return Response.json({ ok: true });
  }


  const { command, args } = parseCommand(message.text);
  let reply = '';
  let inlineMarkup: { inline_keyboard: Array<Array<{ text: string; callback_data: string }>> } | undefined;

  if (command === '/help' || command === '/start') {
    reply = `📖 *Panduan Bot Bali Rus Tour:*\n\n` +
      `1️⃣ *Menandai Booking (Bisa Tanggal + Nama + Tour):*\n` +
      `• \`/book 15-12-2026 Ivan - Ubud Tour\`\n` +
      `• \`/book 20-12-2026 22-12-2026 Alex - Nusa Penida\`\n` +
      `_(Bisa format DD-MM-YYYY atau YYYY-MM-DD)_\n\n` +
      `2️⃣ *Membatalkan Booking:*\n` +
      `• \`/unbook 15-12-2026\`\n\n` +
      `3️⃣ *Cek Jadwal:*\n` +
      `• Tekan tombol "📅 Jadwal Bulan Ini" lalu pilih tahun dan bulan.\n` +
      `• Ketik \`/status\` untuk membuka pilihan tahun dan bulan.\n\n` +
      `4️⃣ *Kalender Interaktif:*\n` +
      `• Tekan tombol "🗓️ Kalender" untuk memilih tanggal langsung di chat.`;
  } else if (command === '/cal' || command === '/calendar') {
    const now = new Date();
    const cal = await buildCalendarKeyboard(now.getFullYear(), now.getMonth() + 1);
    reply = `🗓️ *Kalender Jadwal (${cal.monthName} ${cal.year})*\n🔴 = Sudah Terisi (Booked)\n_Klik tanggal untuk aksi booking:_`;
    inlineMarkup = { inline_keyboard: cal.keyboard };
  } else if (command === '/status') {
    const now = new Date();
    reply = `📋 *Pilih bulan untuk melihat jadwal (${now.getFullYear()}):*`;
    inlineMarkup = await buildStatusMonthKeyboard(now.getFullYear());
  } else if (command === '/book') {
    const firstDate = normalizeDate(args[0]);
    if (!firstDate) {
      reply = `⚠️ Format tanggal tidak sesuai.\nContoh:\n• \`/book 15-12-2026 Ivan - Ubud Tour\`\n• \`/book 20-12-2026 22-12-2026 Alex\``;
    } else {
      const secondDate = normalizeDate(args[1]);
      if (secondDate) {
        const dates = dateRange(firstDate, secondDate);
        if (!dates) {
          reply = `⚠️ Tanggal akhir harus setelah tanggal awal (maksimal rentang ${maxBookRangeDays} hari).`;
        } else {
          const note = args.slice(2).join(' ').trim() || 'Booked';
          for (const val of dates) {
            await db.delete(bookedDates).where(eq(bookedDates.date, val));
            await db.insert(bookedDates).values({ date: val, status: 'booked', note });
          }
          reply = `✅ *${dates.length} hari berhasil ditandai BOOKED:*\n📅 ${dates[0]} s/d ${dates[dates.length - 1]}\n📝 Catatan: ${note}`;
        }
      } else {
        const note = args.slice(1).join(' ').trim() || 'Booked';
        await db.delete(bookedDates).where(eq(bookedDates.date, firstDate));
        await db.insert(bookedDates).values({ date: firstDate, status: 'booked', note });
        reply = `✅ *1 hari berhasil ditandai BOOKED:*\n📅 ${firstDate}\n📝 Catatan: ${note}`;
      }
    }
  } else if (command === '/unbook') {
    const targetDate = normalizeDate(args[0]);
    if (!targetDate) {
      reply = `⚠️ Format salah. Contoh: \`/unbook 15-12-2026\``;
    } else {
      await db.delete(bookedDates).where(eq(bookedDates.date, targetDate));
      reply = `✅ Booking tanggal *${targetDate}* berhasil dibatalkan.`;
    }
  } else {
    reply = `Perintah tidak dikenal. Tekan "ℹ️ Bantuan" atau ketik \`/help\`.`;
  }

  try {
    const payload: Record<string, unknown> = {
      chat_id: adminChatId,
      text: reply,
      parse_mode: 'Markdown',
      reply_markup: inlineMarkup ?? defaultReplyKeyboard
    };
    await telegramRequest(token, 'sendMessage', payload);
  } catch (error) {
    console.error('Telegram reply request failed:', error);
  }
  return Response.json({ ok: true });
}
