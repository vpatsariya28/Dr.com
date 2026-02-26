import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';

export const doctorLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM doctors WHERE email = $1', [email]);
    const doctor = result.rows[0];

    if (!doctor || !(await bcrypt.compare(password, doctor.password_hash))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ sub: doctor.id, role: 'doctor' }, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn
    });

    return res.json({ token, doctor: { id: doctor.id, name: doctor.name, specialization: doctor.specialization } });
  } catch (error) {
    return next(error);
  }
};
