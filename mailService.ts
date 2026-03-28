import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Explicitly load .env from the server root
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const smtpUser = (process.env.SMTP_USER || '').trim();
const smtpPass = (process.env.SMTP_PASS || '').replace(/\s/g, '');

console.log('--- Mail Service Debug ---');
console.log('Email:', smtpUser || 'MISSING');
console.log('Pass Length:', smtpPass.length);
console.log('Config: Port 587 (STARTTLS)');
console.log('---------------------------');

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // Use STARTTLS
    pool: true,
    maxConnections: 5,
    maxMessages: 100,
    auth: {
        user: smtpUser,
        pass: smtpPass,
    },
    tls: {
        rejectUnauthorized: false
    }
});

export const sendOTPMail = async (to: string, otp: string) => {
    const mailOptions = {
        from: `"GreenWatch" <${smtpUser}>`,
        to,
        subject: `${otp} is your GreenWatch code`, 
        text: `Your GreenWatch verification code is: ${otp}. It will expire in 5 minutes.`,
        priority: 'high' as const,
        headers: {
            'X-Priority': '1 (Highest)',
            'X-MSMail-Priority': 'High',
            'Importance': 'high'
        }
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('--- MAIL SENT SUCCESSFULLY ---');
        console.log('From Account:', smtpUser);
        console.log('To Recipient:', to);
        console.log('Message ID:', info.messageId);
        console.log('Response:', info.response);
        console.log('------------------------------');
    } catch (error: any) {
        console.error('--- MAIL SEND FAILURE ---');
        console.error('Target:', to);
        console.log('-------------------------');
        console.error('Error Details:', {
            code: error.code,
            response: error.response,
            message: error.message
        });
        
        throw new Error('Failed to send OTP email. Please ensure your SMTP_PASS in .env is a fresh 16-character App Password.');
    }
};
