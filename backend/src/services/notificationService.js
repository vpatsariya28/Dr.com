import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const transporter = nodemailer.createTransport({
  host: env.smtp.host,
  port: env.smtp.port,
  secure: false,
  auth: { user: env.smtp.user, pass: env.smtp.pass }
});

export const sendConfirmationEmail = async ({ email, subject, html }) => {
  if (!email) return;
  await transporter.sendMail({ from: env.smtp.from, to: email, subject, html });
};

export const sendSmsMock = async ({ phone, message }) => {
  console.log(`[SMS MOCK] to=${phone} message=${message}`);
};
