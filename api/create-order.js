import Razorpay from 'razorpay';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keyId = (process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();

  const { amount, taskId } = req.body || {};
  const amountRupees = Math.max(10, Number(amount) || 50);
  const amountPaise = Math.round(amountRupees * 100);

  if (!keyId || !keySecret || keyId.includes('YOUR_KEY')) {
    return res.status(200).json({
      orderId: `order_demo_${Date.now()}`,
      amount: amountPaise,
      currency: 'INR',
      keyId: keyId || null,
      isDemo: true
    });
  }

  try {
    const instance = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await instance.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `rcpt_${taskId || Date.now()}`,
      payment_capture: 0
    });

    return res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
      isDemo: false
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Razorpay order creation failed' });
  }
}
