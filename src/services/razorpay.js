// Client-Side Razorpay Checkout Service for Genie

export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      return resolve(true);
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function launchRazorpayCheckout({
  amount,
  taskId,
  taskTitle,
  timeLimit,
  userName,
  userEmail,
  onSuccess,
  onFailure
}) {
  let orderData = null;

  try {
    const res = await fetch('/api/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, taskId })
    });
    if (res.ok) {
      orderData = await res.json();
    }
  } catch {
    // Local Vite dev without serverless API falls back below
  }

  const publicKey =
    orderData?.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID || '';

  // If no Razorpay Test Key is configured yet, fall back cleanly to Demo Escrow
  if (!publicKey || publicKey.includes('YOUR_KEY')) {
    onSuccess?.({
      paymentId: `pay_demo_${Date.now()}`,
      orderId: orderData?.orderId || `order_demo_${Date.now()}`,
      mode: 'DEMO_ESCROW'
    });
    return;
  }

  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    onFailure?.('Could not load Razorpay Checkout SDK.');
    return;
  }

  const options = {
    key: publicKey,
    amount: orderData?.amount || Math.round(amount * 100),
    currency: 'INR',
    name: 'Genie Campus',
    description: `${taskTitle.slice(0, 40)} (${timeLimit})`,
    ...(orderData?.orderId && !orderData?.isDemo
      ? { order_id: orderData.orderId }
      : {}),
    prefill: {
      name: userName || 'Campus Student',
      email: userEmail || 'student@campus.edu',
      contact: '9999999999'
    },
    theme: {
      color: '#2563EB'
    },
    config: {
      display: {
        blocks: {
          upi_first: {
            name: 'Pay via UPI (PhonePe / GPay / Paytm)',
            instruments: [
              { method: 'upi', flows: ['intent', 'collect', 'qr'] },
              { method: 'card' },
              { method: 'netbanking' }
            ]
          }
        },
        sequence: ['block.upi_first'],
        preferences: {
          show_default_blocks: true
        }
      }
    },
    handler: async function (response) {
      try {
        await fetch('/api/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(response)
        });
      } catch {
        // Non-blocking verification
      }

      onSuccess?.({
        paymentId: response.razorpay_payment_id,
        orderId: response.razorpay_order_id || orderData?.orderId,
        signature: response.razorpay_signature,
        mode: 'RAZORPAY_TEST'
      });
    },
    modal: {
      ondismiss: function () {
        onFailure?.('Razorpay payment window was closed.');
      }
    }
  };

  const rzp = new window.Razorpay(options);
  rzp.on('payment.failed', (errRes) => {
    onFailure?.(errRes?.error?.description || 'Payment failed.');
  });
  rzp.open();
}
