import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  const { gigId, enteredOtp, runnerName } = req.body || {};
  if (!gigId || !enteredOtp) {
    return res.status(400).json({ verified: false, error: 'Missing gigId or OTP' });
  }

  if (!supabaseUrl || !serviceKey) {
    return res.status(500).json({ verified: false, error: 'Backend secret key not configured' });
  }

  try {
    const admin = createClient(supabaseUrl, serviceKey);

    // 1. Look up secret OTP on server only
    const { data: secretRow, error: secretErr } = await admin
      .from('gig_secrets')
      .select('otp')
      .eq('gig_id', gigId)
      .maybeSingle();

    if (secretErr) {
      return res.status(500).json({ verified: false, error: secretErr.message });
    }

    // Fallback check for older seeded demo gigs if not in gig_secrets
    let expectedOtp = secretRow?.otp;
    if (!expectedOtp) {
      const { data: gigRow } = await admin
        .from('gigs')
        .select('otp')
        .eq('id', gigId)
        .maybeSingle();
      expectedOtp = gigRow?.otp;
    }

    if (!expectedOtp || expectedOtp === '****') {
      return res.status(404).json({ verified: false, error: 'OTP record not found on server' });
    }

    if (String(enteredOtp).trim() !== String(expectedOtp).trim()) {
      return res.status(400).json({ verified: false, error: 'Invalid 4-digit OTP' });
    }

    // 2. Mark gig DONE atomically on the server
    const { error: updateErr } = await admin
      .from('gigs')
      .update({ status: 'DONE', step: 4, ...(runnerName ? { runner: runnerName } : {}) })
      .eq('id', gigId);

    if (updateErr) {
      return res.status(500).json({ verified: false, error: updateErr.message });
    }

    return res.status(200).json({ verified: true });
  } catch (err) {
    return res.status(500).json({ verified: false, error: err.message || 'OTP verification error' });
  }
}
