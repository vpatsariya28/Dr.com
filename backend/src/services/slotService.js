import { withTransaction } from '../config/db.js';

const combineDateAndTime = (dateStr, timeStr) => new Date(`${dateStr}T${timeStr}:00.000Z`);

export const generateSlotsForDate = async ({ doctorId, date, client }) => {
  const qClient = client;
  const scheduleResult = await qClient.query(
    `SELECT * FROM doctor_schedule WHERE doctor_id = $1 AND day_of_week = EXTRACT(DOW FROM $2::date)::int`,
    [doctorId, date]
  );

  if (scheduleResult.rows.length === 0) return [];

  const generated = [];
  for (const schedule of scheduleResult.rows) {
    let cursor = combineDateAndTime(date, schedule.start_time);
    const end = combineDateAndTime(date, schedule.end_time);

    while (cursor < end) {
      const slotEnd = new Date(cursor.getTime() + schedule.slot_duration * 60000);
      if (slotEnd > end) break;

      const insert = await qClient.query(
        `INSERT INTO slots (doctor_id, slot_start, slot_end, status)
         VALUES ($1, $2, $3, 'free')
         ON CONFLICT (doctor_id, slot_start) DO NOTHING
         RETURNING *`,
        [doctorId, cursor.toISOString(), slotEnd.toISOString()]
      );

      if (insert.rows[0]) generated.push(insert.rows[0]);
      cursor = slotEnd;
    }
  }

  return generated;
};

export const getAvailableSlots = async ({ doctorId, date, pool }) =>
  withTransaction(async (client) => {
    await generateSlotsForDate({ doctorId, date, client });

    const result = await client.query(
      `SELECT s.*
       FROM slots s
       LEFT JOIN appointments a ON a.slot_id = s.id AND a.status = 'confirmed'
       LEFT JOIN slot_locks sl ON sl.slot_id = s.id AND sl.expires_at > NOW()
       WHERE s.doctor_id = $1
         AND s.slot_start::date = $2::date
         AND s.status = 'free'
         AND a.id IS NULL
         AND sl.id IS NULL
       ORDER BY s.slot_start`,
      [doctorId, date]
    );

    return result.rows;
  });
