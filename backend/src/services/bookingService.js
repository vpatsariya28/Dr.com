import { withTransaction } from '../config/db.js';
import { sendConfirmationEmail, sendSmsMock } from './notificationService.js';

const LOCK_MINUTES = 5;

export const lockSlot = async ({ doctorId, slotId, patientEmail }) =>
  withTransaction(async (client) => {
    const slotResult = await client.query(
      `SELECT * FROM slots WHERE id = $1 AND doctor_id = $2 FOR UPDATE`,
      [slotId, doctorId]
    );

    const slot = slotResult.rows[0];
    if (!slot || slot.status !== 'free') {
      throw new Error('Slot not available');
    }

    const activeLock = await client.query(
      `SELECT * FROM slot_locks WHERE slot_id = $1 AND expires_at > NOW()`,
      [slotId]
    );

    if (activeLock.rows.length > 0) {
      throw new Error('Slot already locked');
    }

    const lock = await client.query(
      `INSERT INTO slot_locks (slot_id, doctor_id, locked_by, expires_at)
       VALUES ($1, $2, $3, NOW() + ($4 || ' minutes')::interval)
       RETURNING *`,
      [slotId, doctorId, patientEmail, LOCK_MINUTES]
    );

    return lock.rows[0];
  });

export const confirmBooking = async ({ doctorId, slotId, patient, paymentStatus, lockId }) =>
  withTransaction(async (client) => {
    const lockResult = await client.query(
      `SELECT * FROM slot_locks WHERE id = $1 AND slot_id = $2 AND expires_at > NOW() FOR UPDATE`,
      [lockId, slotId]
    );

    if (!lockResult.rows[0]) {
      throw new Error('Lock expired. Please reselect slot.');
    }

    const slotResult = await client.query(`SELECT * FROM slots WHERE id = $1 FOR UPDATE`, [slotId]);
    if (!slotResult.rows[0] || slotResult.rows[0].status !== 'free') {
      throw new Error('Slot unavailable');
    }

    const patientResult = await client.query(
      `INSERT INTO patients (full_name, email, phone, age)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [patient.fullName, patient.email, patient.phone, patient.age]
    );

    const appointmentResult = await client.query(
      `INSERT INTO appointments (doctor_id, patient_id, slot_id, payment_status, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [doctorId, patientResult.rows[0].id, slotId, paymentStatus || 'pending']
    );

    await client.query(`UPDATE slots SET status = 'booked' WHERE id = $1`, [slotId]);
    await client.query(`DELETE FROM slot_locks WHERE id = $1`, [lockId]);

    await sendConfirmationEmail({
      email: patient.email,
      subject: 'Appointment Confirmed',
      html: `<h2>Appointment Confirmed</h2><p>Your booking ID is ${appointmentResult.rows[0].id}</p>`
    });

    await sendSmsMock({
      phone: patient.phone,
      message: `Appointment confirmed. Booking #${appointmentResult.rows[0].id}`
    });

    return appointmentResult.rows[0];
  });
