
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function check() {
    console.log('--- Checking Unverified Users ---');
    const { data: unverified, error: uError } = await supabase
        .from('profiles')
        .select('*')
        .eq('is_verified', false)
        .order('created_at', { ascending: false })
        .limit(5);

    if (uError) console.error(uError);
    else console.log('Unverified Users:', unverified);

    console.log('--- Checking Latest OTPs ---');
    const { data: otps, error: oError } = await supabase
        .from('otps')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

    if (oError) console.error(oError);
    else console.log('Latest OTPs:', otps);
}

check();
