import { pool } from '../config/db.js';
import { scheduleSchema } from '../utils/validators.js';

export const upsertSchedule = async (req, res, next) => {
  try {
    const doctorId = Number(req.user.sub);
    const payload = scheduleSchema.parse(req.body);

    const result = await pool.query(
      `INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, slot_duration)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (doctor_id, day_of_week)
       DO UPDATE SET start_time = EXCLUDED.start_time,
                     end_time = EXCLUDED.end_time,
                     slot_duration = EXCLUDED.slot_duration
       RETURNING *`,
      [doctorId, payload.dayOfWeek, payload.startTime, payload.endTime, payload.slotDuration]
    );

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

export const upcomingAppointments = async (req, res, next) => {
  try {
    const doctorId = Number(req.user.sub);
    const result = await pool.query(
      `SELECT a.*, p.full_name, p.phone, p.email, s.slot_start, s.slot_end
       FROM appointments a
       JOIN patients p ON p.id = a.patient_id
       JOIN slots s ON s.id = a.slot_id
       WHERE a.doctor_id = $1 AND s.slot_start > NOW() AND a.status = 'confirmed'
       ORDER BY s.slot_start`,
      [doctorId]
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
};

export const cancelAppointment = async (req, res, next) => {
  try {
    const doctorId = Number(req.user.sub);
    const appointmentId = Number(req.params.id);

    await pool.query(`UPDATE appointments SET status = 'cancelled' WHERE id = $1 AND doctor_id = $2`, [appointmentId, doctorId]);
    await pool.query(
      `UPDATE slots SET status = 'free' WHERE id IN (SELECT slot_id FROM appointments WHERE id = $1 AND doctor_id = $2)`,
      [appointmentId, doctorId]
    );

    res.json({ message: 'Appointment cancelled' });
  } catch (error) {
    next(error);
  }
};

export const blockTime = async (req, res, next) => {
  try {
    const doctorId = Number(req.user.sub);
    const { slotId } = req.body;

    await pool.query(`UPDATE slots SET status = 'blocked' WHERE id = $1 AND doctor_id = $2 AND status = 'free'`, [slotId, doctorId]);
    res.json({ message: 'Slot blocked' });
  } catch (error) {
    next(error);
  }
};
