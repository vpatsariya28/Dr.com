import { pool } from '../config/db.js';
import { getAvailableSlots } from '../services/slotService.js';
import { bookingSchema } from '../utils/validators.js';
import { confirmBooking, lockSlot } from '../services/bookingService.js';

export const listDoctors = async (_req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, name, specialization, experience_years, consultation_fee FROM doctors WHERE active = true ORDER BY name'
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
};

export const availableSlots = async (req, res, next) => {
  try {
    const doctorId = Number(req.params.doctorId);
    const { date } = req.query;
    const slots = await getAvailableSlots({ doctorId, date, pool });
    res.json(slots);
  } catch (error) {
    next(error);
  }
};

export const lockAppointmentSlot = async (req, res, next) => {
  try {
    const { doctorId, slotId, email } = req.body;
    const lock = await lockSlot({ doctorId, slotId, patientEmail: email });
    res.json(lock);
  } catch (error) {
    next(error);
  }
};

export const bookAppointment = async (req, res, next) => {
  try {
    const payload = bookingSchema.parse(req.body);

    const slotResult = await pool.query(
      'SELECT id FROM slots WHERE doctor_id = $1 AND slot_start = $2 LIMIT 1',
      [payload.doctorId, payload.slotStart]
    );

    const slot = slotResult.rows[0];
    if (!slot) return res.status(400).json({ message: 'Invalid slot selected' });

    const appointment = await confirmBooking({
      doctorId: payload.doctorId,
      slotId: slot.id,
      patient: payload.patient,
      paymentStatus: payload.paymentRequired ? 'paid' : 'not_required',
      lockId: payload.lockId
    });

    return res.status(201).json(appointment);
  } catch (error) {
    return next(error);
  }
};
