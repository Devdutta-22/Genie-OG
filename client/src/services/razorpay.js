// Client-Side Razorpay Payment Gateway Service

// Dynamically ensure checkout.js is ready
export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      return resolve(true);
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.error('Failed to load Razorpay checkout.js script');
      resolve(false);
    };
    document.body.appendChild(script);
  });
}

// Create real order on backend
export async function createBackendOrder({ amount, taskId, timeLimitMinutes, requesterEmail }) {
  const res = await fetch('/api/payment/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount, taskId, timeLimitMinutes, requesterEmail })
  });
  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error || `Failed to create order (Status ${res.status})`);
  }
  return await res.json();
}

// Launch Official Razorpay Popup
export async function launchOfficialRazorpayCheckout({
  amount,
  taskId,
  taskTitle,
  timeLimitMinutes,
  userEmail,
  userName,
  onSuccess,
  onFailure
}) {
  // 1. Ensure Razorpay script is loaded
  const isLoaded = await loadRazorpayScript();
  if (!isLoaded || !window.Razorpay) {
    throw new Error('Razorpay Checkout SDK could not be loaded. Please check your internet connection.');
  }

  // 2. Fetch real Order ID from backend
  const orderData = await createBackendOrder({
    amount,
    taskId,
    timeLimitMinutes,
    requesterEmail: userEmail
  });

  console.log('📦 Razorpay Order Created:', orderData);

  return new Promise((resolve, reject) => {
    const options = {
      key: orderData.keyId,
      amount: orderData.amount, // in paise
      currency: 'INR',
      name: 'Genie Campus Marketplace',
      description: `Task: ${taskTitle.slice(0, 35)} (${timeLimitMinutes / 60}h Escrow)`,
      order_id: orderData.orderId,
      prefill: {
        name: userName || 'Campus Student',
        email: userEmail || 'student@campus.edu',
        contact: '9999999999'
      },
      notes: {
        taskId: taskId || 'task_adhoc',
        timeLimit: `${timeLimitMinutes} minutes`,
        escrow: 'Held in platform escrow until 4-digit OTP release'
      },
      theme: {
        color: '#000000'
      },
      // Explicitly request UPI, Card and Netbanking instruments
      config: {
        display: {
          blocks: {
            preferred: {
              name: 'Recommended',
              instruments: [
                { method: 'upi' },
                { method: 'card' },
                { method: 'netbanking' }
              ]
            }
          },
          sequence: ['block.preferred'],
          preferences: {
            show_default_blocks: true
          }
        }
      },
      handler: async function (response) {
        console.log('✅ Razorpay Payment Succeeded:', response);

        try {
          // Verify signature on backend
          await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response)
          });
        } catch (verErr) {
          console.warn('Backend verification note:', verErr);
        }

        const paymentResult = {
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id || orderData.orderId,
          signature: response.razorpay_signature,
          method: 'RAZORPAY_LIVE_POPUP',
          amount: amount,
          status: 'AUTHORIZED'
        };

        if (onSuccess) onSuccess(paymentResult);
        resolve(paymentResult);
      },
      modal: {
        ondismiss: function () {
          console.log('Razorpay modal dismissed by user');
          if (onFailure) onFailure('Payment window closed before completing.');
        }
      }
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (errResponse) {
        console.error('❌ Razorpay Payment Failed:', errResponse.error);
        const desc = errResponse.error?.description || 'Payment failed.';
        if (onFailure) onFailure(desc);
        reject(new Error(desc));
      });
      rzp.open();
    } catch (openErr) {
      console.error('Error opening Razorpay modal:', openErr);
      if (onFailure) onFailure(openErr.message);
      reject(openErr);
    }
  });
}
