import crypto from 'node:crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};

  if (!razorpay_order_id || !razorpay_payment_id) {
    return res.status(400).json({ error: 'Missing payment verification params' });
  }

  if (!keySecret) {
    return res.status(200).json({
      verified: true,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      status: 'ESCROW_DEMO_VERIFIED'
    });
  }

  const hmac = crypto.createHmac('sha256', keySecret);
  hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
  const expected = hmac.digest('hex');

  const verified = expected === razorpay_signature;
  return res.status(200).json({
    verified,
    paymentId: razorpay_payment_id,
    orderId: razorpay_order_id,
    status: verified ? 'ESCROW_AUTHORIZED' : 'SIGNATURE_MISMATCH'
  });
}
