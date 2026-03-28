
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;

console.log('Testing SMTP for:', smtpUser);

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
        user: smtpUser,
        pass: smtpPass,
    }
});

async function test() {
    try {
        await transporter.verify();
        console.log('--- SMTP VERIFIED SUCCESSFULLY ---');
        
        const info = await transporter.sendMail({
            from: smtpUser,
            to: smtpUser, // Send to self
            subject: 'GreenWatch SMTP Test',
            text: 'This is a test email to verify SMTP configuration.'
        });
        console.log('Message sent: %s', info.messageId);
    } catch (error) {
        console.error('--- SMTP TEST FAILED ---');
        console.error(error);
    }
}

test();
