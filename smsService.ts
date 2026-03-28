import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioNumber = process.env.TWILIO_PHONE_NUMBER;

const client = twilio(accountSid, authToken);

export const sendOTPSMS = async (to: string, otp: string) => {
    try {
        await client.messages.create({
            body: `Your GreenWatch verification code is: ${otp}. It will expire in 5 minutes.`,
            from: twilioNumber,
            to: to,
        });
        console.log(`OTP sent to phone ${to}`);
    } catch (error) {
        console.error('SMS send error:', error);
        throw new Error('Failed to send OTP SMS');
    }
};
