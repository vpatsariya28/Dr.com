import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';

export const addDoctor = async (req, res, next) => {
  try {
    const { name, email, password, specialization, experienceYears, consultationFee } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO doctors (name, email, password_hash, specialization, experience_years, consultation_fee, active)
       VALUES ($1, $2, $3, $4, $5, $6, true)
       RETURNING id, name, email`,
      [name, email, passwordHash, specialization, experienceYears, consultationFee]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

export const removeDoctor = async (req, res, next) => {
  try {
    await pool.query('UPDATE doctors SET active = false WHERE id = $1', [Number(req.params.id)]);
    res.json({ message: 'Doctor removed' });
  } catch (error) {
    next(error);
  }
};

export const dashboardMetrics = async (_req, res, next) => {
  try {
    const [bookingCount, revenue] = await Promise.all([
      pool.query(`SELECT COUNT(*)::int AS total_bookings FROM appointments WHERE status = 'confirmed'`),
      pool.query(`SELECT COALESCE(SUM(d.consultation_fee), 0)::numeric(10,2) AS revenue
                  FROM appointments a
                  JOIN doctors d ON d.id = a.doctor_id
                  WHERE a.status = 'confirmed' AND a.payment_status = 'paid'`)
    ]);

    res.json({
      totalBookings: bookingCount.rows[0].total_bookings,
      revenue: revenue.rows[0].revenue
    });
  } catch (error) {
    next(error);
  }
};

export const exportBookingsCsv = async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT a.id, d.name AS doctor, p.full_name AS patient, s.slot_start, a.payment_status, a.status
       FROM appointments a
       JOIN doctors d ON d.id = a.doctor_id
       JOIN patients p ON p.id = a.patient_id
       JOIN slots s ON s.id = a.slot_id
       ORDER BY a.created_at DESC`
    );

    const csv = [
      'appointment_id,doctor,patient,slot_start,payment_status,status',
      ...result.rows.map((r) => `${r.id},${r.doctor},${r.patient},${r.slot_start.toISOString()},${r.payment_status},${r.status}`)
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="bookings-report.csv"');
    res.send(csv);
  } catch (error) {
    next(error);
  }
};
