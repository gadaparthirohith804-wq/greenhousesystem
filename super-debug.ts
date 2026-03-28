
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);

async function superDebug() {
    console.log('=== SYSTEM AUDIT ===');
    
    // 1. Check Profiles
    const { data: profiles } = await supabase.from('profiles').select('email, is_verified');
    console.log('\nPROFILES:');
    profiles?.forEach(p => console.log(`- ${p.email} [Verified: ${p.is_verified}]`));

    // 2. Check otps
    const { data: otps } = await supabase.from('otps').select('*').order('created_at', { ascending: false });
    console.log('\nOTPS IN DB:');
    otps?.forEach(o => {
        const age = (Date.now() - new Date(o.created_at).getTime()) / 1000 / 60;
        console.log(`- ${o.email} | OTP: "${o.otp}" | Age: ${age.toFixed(1)}m | Created: ${o.created_at}`);
    });

    console.log('\n=== END AUDIT ===');
}

superDebug();
