
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function debug() {
    console.log('--- Current OTP Records ---');
    const { data, error } = await supabase
        .from('otps')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching OTPs:', error);
    } else {
        console.log('Total OTPs:', data.length);
        data.forEach(otp => {
            console.log(`Email: ${otp.email}, OTP: [${otp.otp}], Type: ${typeof otp.otp}, Created: ${otp.created_at}`);
        });
    }
}

debug();
