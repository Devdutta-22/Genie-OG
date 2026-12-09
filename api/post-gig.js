import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  const { gig } = req.body || {};
  if (!gig || !gig.id || !gig.title || !gig.poster) {
    return res.status(400).json({ error: 'Missing required gig fields' });
  }

  // Generate 4-digit OTP securely on the backend
  const secretOtp = String(crypto.randomInt(1000, 10000));

  const publicGigRow = {
    id: gig.id,
    category: gig.category,
    title: gig.title,
    pickup: gig.pickup,
    dropoff: gig.dropoff,
    time_limit: gig.timeLimit,
    amount: gig.amount,
    poster: gig.poster,
    runner: null,
    status: 'OPEN',
    step: 1,
    otp: '****', // Masked in public gigs table so runners cannot see it
    lat: gig.lat ?? null,
    lng: gig.lng ?? null
  };

  if (!supabaseUrl || !serviceKey) {
    return res.status(200).json({
      gig: { ...gig, otp: '****' },
      posterOtp: secretOtp,
      storedInDb: false
    });
  }

  try {
    const admin = createClient(supabaseUrl, serviceKey);

    const { error: gigErr } = await admin.from('gigs').insert([publicGigRow]);
    if (gigErr) {
      return res.status(500).json({ error: gigErr.message });
    }

    const { error: secretErr } = await admin
      .from('gig_secrets')
      .insert([{ gig_id: gig.id, poster: gig.poster, otp: secretOtp }]);

    if (secretErr) {
      return res.status(500).json({ error: secretErr.message });
    }

    return res.status(200).json({
      gig: { ...gig, otp: '****' },
      posterOtp: secretOtp,
      storedInDb: true
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error creating gig' });
  }
}
