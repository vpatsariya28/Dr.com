import { Router } from 'express';
import { doctorLogin } from '../controllers/authController.js';
import {
  availableSlots,
  bookAppointment,
  listDoctors,
  lockAppointmentSlot
} from '../controllers/patientController.js';
import {
  blockTime,
  cancelAppointment,
  upcomingAppointments,
  upsertSchedule
} from '../controllers/doctorController.js';
import {
  addDoctor,
  dashboardMetrics,
  exportBookingsCsv,
  removeDoctor
} from '../controllers/adminController.js';
import { authRequired } from '../middleware/auth.js';

export const router = Router();

router.post('/auth/doctor/login', doctorLogin);

router.get('/doctors', listDoctors);
router.get('/doctors/:doctorId/slots', availableSlots);
router.post('/slots/lock', lockAppointmentSlot);
router.post('/appointments', bookAppointment);

router.post('/doctor/schedule', authRequired(['doctor']), upsertSchedule);
router.get('/doctor/appointments', authRequired(['doctor']), upcomingAppointments);
router.patch('/doctor/appointments/:id/cancel', authRequired(['doctor']), cancelAppointment);
router.patch('/doctor/slots/block', authRequired(['doctor']), blockTime);

router.post('/admin/doctors', addDoctor);
router.patch('/admin/doctors/:id/remove', removeDoctor);
router.get('/admin/metrics', dashboardMetrics);
router.get('/admin/reports/bookings.csv', exportBookingsCsv);
