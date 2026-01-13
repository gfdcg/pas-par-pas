const axios = require('axios');

const TUNNEL_URL = "https://e02988bab7a763.lhr.life";

async function testRegister(url) {
    console.log(`Testing Registration on ${url}...`);
    try {
        const res = await axios.post(`${url}/auth/register`, {
            nom: "TestUser",
            email: "test_tunnel_" + Date.now() + "@example.com",
            password: "password123",
            age: 25,
            poids: 70,
            taille: 175
        }, {
            headers: { "Bypass-Tunnel-Reminder": "true" }
        });
        console.log("✅ API Success:", res.data);
        return res.data;
    } catch (error) {
        console.error(`❌ API Failed: ${error.message}`);
        if (error.response) {
            console.error(`Status: ${error.response.status}`);
            console.error(`Data: ${JSON.stringify(error.response.data)}`);
        }
        throw error;
    }
}

async function testRecordStep(url, userId) {
    console.log(`Testing Step Record on ${url} for User ${userId}...`);
    try {
        const response = await axios.post(`${url}/api/record`, {
            userId: userId,
            date: new Date().toISOString().split('T')[0],
            nbPas: 100,
            calories: 5.5
        });
        console.log(`✅ Record Success: ${JSON.stringify(response.data)}`);
        return response.data;
    } catch (error) {
        console.error(`❌ Record Failed: ${error.message}`);
        if (error.response) {
            console.error(`Status: ${error.response.status}`);
            console.error(`Data: ${JSON.stringify(error.response.data)}`);
        }
        throw error;
    }
}

testRegister(TUNNEL_URL)
    .then(data => testRecordStep(TUNNEL_URL, data.userId))
    .catch(err => {
        console.error("Test failed:", err.message);
        process.exit(1);
    });
