
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const axios = require('axios'); // For sending logs to SOC

const app = express();
const PORT = 4000; // Target App runs on 4000
const SOC_URL = 'http://localhost:3000/api/events'; // Placeholder for SOC API

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Mock User Database (Hardcoded for simplicity)
const USERS = {
    'admin': 'password123',
    'user': '123456'
};

// --- LOGGING FUNCTION ---
// Sends activity logs to the SOC Dashboard
async function logToSOC(event) {
    console.log(`[LOG] ${event.type}: ${event.username || 'unknown'} from ${event.ip}`);

    // Enrich with Phase 5 Data if missing
    if (!event.userAgent) event.userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
    if (!event.location) event.location = 'Unknown'; // In real app, use GeoIP
    if (!event.sessionId) event.sessionId = 'sess_' + Math.random().toString(36).substr(2, 9);

    try {
        await axios.post(SOC_URL, event);
    } catch (err) {
        // SOC might be down, ignore errors affecting target app
        console.error("SOC Connection Failed");
    }
}

// --- ROUTES ---

// Login Endpoint (VULNERABLE: No rate limit, no captcha)
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const ip = req.ip || req.connection.remoteAddress;

    // --- SOC CHECK ---
    try {
        const socRes = await axios.get(SOC_URL);
        const blockedIps = socRes.data.blockedIps || [];

        if (blockedIps.includes(ip)) {
            console.log(`[BLOCK] Rejected login from blocked IP: ${ip}`);
            return res.status(403).json({
                success: false,
                message: '⛔ ACCESS DENIED: Your IP has been flagged by SOC.'
            });
        }
    } catch (err) {
        // SOC is down, fail open (allow traffic) or fail closed. 
        // For demo, we continue.
    }
    // -----------------

    // Log the attempt
    logToSOC({
        timestamp: new Date().toISOString(),
        type: 'LOGIN_ATTEMPT',
        ip: ip,
        username: username,
        details: 'Login attempt received'
    });

    if (USERS[username] && USERS[username] === password) {
        logToSOC({
            timestamp: new Date().toISOString(),
            type: 'LOGIN_SUCCESS',
            severity: 'info',
            ip: ip,
            username: username,
            details: 'Successful login'
        });
        return res.json({ success: true, message: 'Welcome back, ' + username });
    } else {
        logToSOC({
            timestamp: new Date().toISOString(),
            type: 'LOGIN_FAILURE',
            severity: 'warning',
            ip: ip,
            username: username,
            details: 'Invalid credentials'
        });
        return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`>> Vulnerable Target App running on http://localhost:${PORT}`);
});
