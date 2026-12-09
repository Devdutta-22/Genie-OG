import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  const { gigId, posterName } = req.body || {};
  if (!gigId || !posterName) {
    return res.status(400).json({ error: 'Missing gigId or posterName' });
  }

  if (!supabaseUrl || !serviceKey) {
    return res.status(500).json({ error: 'Backend secret key not configured' });
  }

  try {
    const admin = createClient(supabaseUrl, serviceKey);
    const { data, error } = await admin
      .from('gig_secrets')
      .select('otp, poster')
      .eq('gig_id', gigId)
      .maybeSingle();

    if (error || !data) {
      return res.status(404).json({ error: 'OTP not found' });
    }

    if (data.poster !== posterName) {
      return res.status(403).json({ error: 'Only the task poster can view this OTP' });
    }

    return res.status(200).json({ otp: data.otp });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to fetch poster OTP' });
  }
}
