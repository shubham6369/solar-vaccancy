const axios = require('axios');

module.exports = async (req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Credentials', true)
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT')
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    )

    // Handle OPTIONS preflight request
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { amount, customerId, customerPhone, customerEmail, orderNote, returnUrl, orderId } = req.body;
    
    // Validate inputs
    if (!amount || !customerId || !customerPhone || !customerEmail) {
        return res.status(400).json({ error: 'Missing required payment details.' });
    }

    // Cashfree Credentials (hardcoded securely in the backend folder)
    const CASHFREE_CLIENT_ID = "1188736c30b798b96ab08f84ba26378811";
    const CASHFREE_SECRET_KEY = "cfsk_ma_prod_69d90ef010ccadc210b2c71517da3340_f468c95f";
    
    // Cashfree production API endpoint
    const url = 'https://api.cashfree.com/pg/orders'; 

    try {
        const orderData = {
            order_id: orderId || `ORD_${Date.now()}`,
            order_amount: parseFloat(amount).toFixed(2),
            order_currency: "INR",
            customer_details: {
                customer_id: customerId,
                customer_phone: customerPhone,
                customer_email: customerEmail
            },
            order_note: orderNote || "Application Fee",
            order_meta: {
                return_url: returnUrl || "http://localhost:3000/apply.html?cf_order_id={order_id}"
            }
        };

        const response = await axios.post(url, orderData, {
            headers: {
                'x-client-id': CASHFREE_CLIENT_ID,
                'x-client-secret': CASHFREE_SECRET_KEY,
                'x-api-version': '2023-08-01',
                'Content-Type': 'application/json'
            }
        });

        // Return the payment_session_id to the frontend
        return res.status(200).json({
            payment_session_id: response.data.payment_session_id,
            cf_order_id: response.data.cf_order_id
        });

    } catch (error) {
        console.error('Cashfree API Error:', error.response ? error.response.data : error.message);
        return res.status(500).json({
            error: 'Failed to create Cashfree order.',
            details: error.response ? error.response.data : error.message
        });
    }
};
