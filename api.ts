import express from 'express';
import { supabase } from '../services/supabaseClient.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { sendOTPMail } from '../services/mailService.js';

const router = express.Router();

// Mock data for failover
const MOCK_READINGS = [
    { timestamp: new Date(), temperature: 24.5, humidity: 62, soil_moisture: 45, light_intensity: 820 },
    { timestamp: new Date(Date.now() - 3600000), temperature: 23.8, humidity: 65, soil_moisture: 46, light_intensity: 780 },
];

const MOCK_ALERTS = [
    { timestamp: new Date(), type: 'info', message: 'System running with Supabase (Check .env for connection)', zone: 'Global' },
    { timestamp: new Date(Date.now() - 1200000), type: 'warning', message: 'Soil moisture low in Zone B', zone: 'Zone B' },
];

// GET latest sensor readings
router.get('/sensors', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('sensor_readings')
            .select('*')
            .order('timestamp', { ascending: false })
            .limit(20);

        if (error || !data) {
            console.error('Supabase fetch error:', error);
            // Dynamic mock fallback
            const dynamicMock = {
                timestamp: new Date().toISOString(),
                temperature: +(24 + Math.random() * 2).toFixed(1),
                humidity: +(60 + Math.random() * 10).toFixed(0),
                soil_moisture: +(40 + Math.random() * 15).toFixed(0),
                light_intensity: +(800 + Math.random() * 100).toFixed(0)
            };
            return res.json([dynamicMock, ...MOCK_READINGS]);
        }
        res.json(data.length > 0 ? data : MOCK_READINGS);
    } catch (err) {
        res.json(MOCK_READINGS);
    }
});

// POST new sensor reading
router.post('/sensors', async (req, res) => {
    try {
        const { temperature, humidity, soil_moisture, light_intensity } = req.body;
        const { data, error } = await supabase
            .from('sensor_readings')
            .insert([{ temperature, humidity, soil_moisture, light_intensity }])
            .select();

        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (err) {
        res.status(400).json({ message: 'Error saving sensor data' });
    }
});

// GET latest alerts
router.get('/alerts', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('alerts')
            .select('*')
            .order('timestamp', { ascending: false })
            .limit(10);

        if (error || !data) {
            return res.json(MOCK_ALERTS);
        }
        res.json(data.length > 0 ? data : MOCK_ALERTS);
    } catch (err) {
        res.json(MOCK_ALERTS);
    }
});

// POST new alert
router.post('/alerts', async (req, res) => {
    try {
        const { type, message, zone } = req.body;
        const { data, error } = await supabase
            .from('alerts')
            .insert([{ type, message, zone }])
            .select();

        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (err) {
        res.status(400).json({ message: 'Error saving alert' });
    }
});

// --- Authentication Routes ---

// Helper: Generate OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// POST /api/register
router.post('/register', async (req, res) => {
    try {
        let { name, email, password } = req.body;
        email = email?.toLowerCase().trim();

        if (!email || !email.includes('@')) {
            return res.status(400).json({ message: 'Invalid email format' });
        }

        if (!password || password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        // Check if user exists in profiles
        const { data: existingUser } = await supabase
            .from('profiles')
            .select('email, is_verified')
            .eq('email', email)
            .single();

        if (existingUser) {
            if (existingUser.is_verified) {
                return res.status(400).json({ message: 'User already exists and is verified. Please log in.' });
            }
            // If unverified, just send a new OTP and proceed
            console.log(`[Register] User ${email} exists but unverified. Sending fresh OTP.`);
        } else {
            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Create user in profiles (pending verification)
            const { error: userError } = await supabase
                .from('profiles')
                .insert([{ name, email, password: hashedPassword, is_verified: false }]);

            if (userError) throw userError;
        }

        // Generate and save OTP
        const otpCode = generateOTP();
        
        // Clean up ANY old OTPs for this email first
        await supabase.from('otps').delete().eq('email', email);

        const { error: otpError } = await supabase
            .from('otps')
            .insert([{ email, otp: otpCode }]);

        if (otpError) throw otpError;
        
        // Clean up any old OTPs for this email to prevent confusion
        await supabase
            .from('otps')
            .delete()
            .eq('email', email)
            .neq('otp', otpCode);

        // Send OTP via Mail (Backgrounded for instant response)
        sendOTPMail(email, otpCode).catch(err => console.error('Background Mail Error:', err));

        res.status(201).json({ message: 'Registration successful. Please verify the OTP sent to your email.' });
    } catch (err: any) {
        console.error('Registration error:', err);
        res.status(500).json({ message: err.message || 'Error during registration' });
    }
});

// POST /api/verify-otp
router.post('/verify-otp', async (req, res) => {
    try {
        let { email, otp } = req.body;
        email = email?.toLowerCase().trim();

        console.log(`[VerifyOTP] Attempt - Email: "${email}", Received OTP: "${otp}"`);
        
        // Fetch the latest OTP record for this email
        const { data: otpRecord, error: otpError } = await supabase
            .from('otps')
            .select('*')
            .eq('email', email)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

        if (otpError || !otpRecord) {
            console.error('[VerifyOTP] No record found or Error:', otpError?.message);
            return res.status(400).json({ message: 'No verification code found. Please request a new one.' });
        }

        console.log(`[VerifyOTP] Database record: "${otpRecord.otp}" (Type: ${typeof otpRecord.otp})`);

        // Robust comparison: convert both to string and trim any accidental whitespace
        if (otpRecord.otp.toString().trim() !== otp.toString().trim()) {
            console.error('[VerifyOTP] Mismatch! Received:', otp, 'Expected:', otpRecord.otp);
            return res.status(400).json({ message: 'Invalid verification code. Please check your email and try again.' });
        }

        // Check expiration (5 minutes)
        const createdAt = new Date(otpRecord.created_at).getTime();
        const now = Date.now();
        const diffMinutes = (now - createdAt) / (1000 * 60);

        if (diffMinutes > 5) {
            console.error(`[VerifyOTP] Failed: OTP expired ${diffMinutes.toFixed(1)} minutes ago`);
            await supabase.from('otps').delete().eq('id', otpRecord.id);
            return res.status(400).json({ message: 'OTP has expired. Please register again or request a new one.' });
        }

        console.log('[VerifyOTP] Success: Matched OTP record:', otpRecord.id);

        // Mark user as verified
        const { error: updateError } = await supabase
            .from('profiles')
            .update({ is_verified: true })
            .eq('email', email);

        if (updateError) throw updateError;

        // Delete OTP record
        await supabase
            .from('otps')
            .delete()
            .eq('id', otpRecord.id);

        res.json({ 
            success: true, 
            message: 'Account verified successfully!',
            // Return user data for auto-login
            user: { email: email }, 
            token: jwt.sign({ userId: email }, process.env.JWT_SECRET || 'secret_key', { expiresIn: '1d' })
        });
    } catch (err: any) {
        res.status(500).json({ message: err.message || 'Verification error' });
    }
});

// POST /api/login
router.post('/login', async (req, res) => {
    try {
        let { email, password } = req.body;
        email = email?.toLowerCase().trim();

        const { data: user, error: userError } = await supabase
            .from('profiles')
            .select('*')
            .eq('email', email)
            .single();

        if (userError || !user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        if (!user.is_verified) {
            // Trigger new OTP automatically on login attempt for unverified users
            const otpCode = generateOTP();
            
            // Clean up old ones first
            await supabase.from('otps').delete().eq('email', email);
            
            await supabase.from('otps').insert([{ email, otp: otpCode }]);
            sendOTPMail(email, otpCode).catch(err => console.error('Background Mail Error:', err));
            
            return res.status(403).json({ 
                message: 'Account not verified. A new verification code has been sent to your email.',
                needsVerification: true 
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Create JWT
        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'secret_key', { expiresIn: '1d' });

        res.json({ token, user: { name: user.name, email: user.email } });
    } catch (err: any) {
        res.status(500).json({ message: err.message || 'Login error' });
    }
});

// POST /api/forgot-password
router.post('/forgot-password', async (req, res) => {
    try {
        let { email } = req.body;
        email = email?.toLowerCase().trim();
        const { data: user, error: userError } = await supabase
            .from('profiles')
            .select('email')
            .eq('email', email)
            .single();

        if (userError || !user) {
            return res.status(404).json({ message: 'User with this email does not exist' });
        }

        const otpCode = generateOTP();
        
        // Clean up old ones first
        await supabase.from('otps').delete().eq('email', email);

        const { error: otpError } = await supabase
            .from('otps')
            .insert([{ email, otp: otpCode }]);

        if (otpError) throw otpError;

        // Send OTP via Mail (Backgrounded for instant response)
        sendOTPMail(email, otpCode).catch(err => console.error('Background Mail Error:', err));

        res.json({ message: 'OTP sent to your email for password reset.' });
    } catch (err: any) {
        res.status(500).json({ message: err.message || 'Forgot password error' });
    }
});

// POST /api/reset-password
router.post('/reset-password', async (req, res) => {
    try {
        let { email, otp, newPassword } = req.body;
        email = email?.toLowerCase().trim();

        // Fetch the latest OTP record for this email
        const { data: otpRecord, error: otpError } = await supabase
            .from('otps')
            .select('*')
            .eq('email', email)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

        if (otpError || !otpRecord || otpRecord.otp.toString().trim() !== otp.toString().trim()) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await supabase
            .from('profiles')
            .update({ password: hashedPassword })
            .eq('email', email);

        // Delete OTP record
        await supabase
            .from('otps')
            .delete()
            .eq('id', otpRecord.id);

        res.json({ success: true, message: 'Password reset successfully!' });
    } catch (err: any) {
        res.status(500).json({ message: err.message || 'Reset password error' });
    }
});

// POST /api/resend-otp
router.post('/resend-otp', async (req, res) => {
    try {
        let { email } = req.body;
        email = email?.toLowerCase().trim();
        if (!email) return res.status(400).json({ message: 'Email is required' });

        const otpCode = generateOTP();

        // Clean up ANY old OTPs for this email first
        await supabase.from('otps').delete().eq('email', email);

        const { error: otpError } = await supabase
            .from('otps')
            .insert([{ email, otp: otpCode }]);

        if (otpError) throw otpError;

        await sendOTPMail(email, otpCode);
        res.json({ message: 'A new verification code has been sent to your email.' });
    } catch (err: any) {
        console.error('Resend OTP Error:', err);
        res.status(500).json({ message: 'Failed to resend OTP. Please try again later.' });
    }
});

// GET /api/test-smtp
router.get('/test-smtp', async (req, res) => {
    try {
        await sendOTPMail(process.env.SMTP_USER || '', '123456');
        res.json({ message: 'Success! Real email sent to ' + process.env.SMTP_USER });
    } catch (err: any) {
        res.status(500).json({ 
            message: 'Email failed: ' + err.message,
            tip: 'Check your server terminal for detailed error codes.'
        });
    }
});

export default router;
