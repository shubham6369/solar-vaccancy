const axios = require('axios');

module.exports = async (req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Credentials', true)
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS')
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    )

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { orderId } = req.query;

    if (!orderId) {
        return res.status(400).json({ error: 'Missing required orderId parameter.' });
    }

    // Cashfree Credentials (matched with createOrder.js)
    const CASHFREE_CLIENT_ID = "1188736c30b798b96ab08f84ba26378811";
    const CASHFREE_SECRET_KEY = "cfsk_ma_prod_69d90ef010ccadc210b2c71517da3340_f468c95f";
    const url = `https://api.cashfree.com/pg/orders/${orderId}`;

    try {
        const response = await axios.get(url, {
            headers: {
                'x-client-id': CASHFREE_CLIENT_ID,
                'x-client-secret': CASHFREE_SECRET_KEY,
                'x-api-version': '2023-08-01',
                'Content-Type': 'application/json'
            }
        });

        return res.status(200).json({
            order_status: response.data.order_status,
            cf_order_id: response.data.cf_order_id,
            order_amount: response.data.order_amount
        });

    } catch (error) {
        console.error('Cashfree Status Error:', error.response ? error.response.data : error.message);
        return res.status(500).json({
            error: 'Failed to fetch Cashfree order status.',
            details: error.response ? error.response.data : error.message
        });
    }
};
