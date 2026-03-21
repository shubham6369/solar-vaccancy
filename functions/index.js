const functions = require('firebase-functions');
const axios = require('axios');
const cors = require('cors')({ origin: true });

// --- Cashfree API Configuration ---
// These are the credentials provided by you. They are kept securely on the server-side.
const CASHFREE_CLIENT_ID = '1188736c30b798b96ab08f84ba26378811';
const CASHFREE_SECRET_KEY = 'cfsk_ma_prod_69d90ef010ccadc210b2c71517da3340_f468c95f';

// Use Sandbox URL for testing, Production for real live mode
// Sandbox: https://sandbox.cashfree.com/pg/orders
// Production: https://api.cashfree.com/pg/orders
const CASHFREE_API_URL = 'https://api.cashfree.com/pg/orders'; 

exports.createCashfreeOrder = functions.https.onRequest((req, res) => {
    cors(req, res, async () => {
        if (req.method !== 'POST') {
            return res.status(405).json({ error: 'Method Not Allowed' });
        }

        const { amount, customerId, customerPhone, customerEmail, orderNote } = req.body;

        try {
            const orderData = {
                order_amount: amount,
                order_currency: 'INR',
                order_note: orderNote || 'Solar Application Fee',
                customer_details: {
                    customer_id: customerId,
                    customer_phone: customerPhone,
                    customer_email: customerEmail
                },
                order_meta: {
                     payment_methods: "cc,dc,upi,nb" 
                }
            };

            const response = await axios.post(CASHFREE_API_URL, orderData, {
                headers: {
                    'x-client-id': CASHFREE_CLIENT_ID,
                    'x-client-secret': CASHFREE_SECRET_KEY,
                    'Content-Type': 'application/json',
                    'x-api-version': '2023-08-01'
                }
            });

            return res.status(200).json(response.data);
        } catch (error) {
            console.error('Cashfree API Error:', error.response ? error.response.data : error.message);
            return res.status(500).json({
                error: 'Failed to create order',
                details: error.response ? error.response.data : error.message
            });
        }
    });
});
