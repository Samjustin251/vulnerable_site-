
const axios = require('axios');

const SOC_URL = 'http://localhost:3000/api/events';

// Attack Scenarios
const ATTACKS = {
    1: 'Brute Force (Single IP, Many Fails)',
    2: 'Password Spraying (Many Users, One IP)',
    3: 'Credential Stuffing (Mixed Success/Fail)',
    4: 'Session Hijacking (Same Session, Diff IPs)',
    5: 'Bot Attack (High Velocity)'
};

async function sendEvent(event) {
    try {
        await axios.post(SOC_URL, {
            ...event,
            timestamp: new Date().toISOString()
        });
        process.stdout.write('.');
    } catch (e) {
        process.stdout.write('x');
    }
}

async function runAttack(type) {
    console.log(`\n🚀 LAUNCHING: ${ATTACKS[type]}...`);

    switch (type) {
        case 1: // Brute Force
            for (let i = 0; i < 8; i++) {
                await sendEvent({ type: 'LOGIN_FAILURE', ip: '192.168.1.50', username: 'admin', userAgent: 'BadBot/1.0' });
            }
            break;

        case 2: // Password Spraying
            const users = ['alice', 'bob', 'charlie', 'dave', 'eve'];
            for (const user of users) {
                await sendEvent({ type: 'LOGIN_FAILURE', ip: '10.10.10.10', username: user, details: 'Pwd: Password123!' });
            }
            break;

        case 3: // Credential Stuffing
            // 10 events, mix of success/fail
            for (let i = 0; i < 10; i++) {
                const isSuccess = Math.random() > 0.7;
                await sendEvent({
                    type: isSuccess ? 'LOGIN_SUCCESS' : 'LOGIN_FAILURE',
                    ip: '172.16.0.5',
                    username: `user_${i}`
                });
            }
            break;

        case 4: // Session Hijacking
            const sessId = "sess_hacked_123";
            await sendEvent({ type: 'LOGIN_SUCCESS', ip: '1.1.1.1', username: 'victim', sessionId: sessId });
            await sendEvent({ type: 'LOGIN_SUCCESS', ip: '2.2.2.2', username: 'victim', sessionId: sessId }); // Trigger
            break;

        case 5: // Bot Attack
            for (let i = 0; i < 25; i++) {
                await sendEvent({ type: 'LOGIN_FAILURE', ip: '5.5.5.5', username: 'bot_attempt', userAgent: 'Python-requests/2.2' });
            }
            break;

        case 6: // MFA Fatigue (Spamming MFA Requests)
            console.log("Simulating MFA Bombing...");
            for (let i = 0; i < 8; i++) {
                await sendEvent({ type: 'MFA_CHALLENGE', ip: '6.6.6.6', username: 'ceo_victim', mfaStatus: 'challenged' });
            }
            await sendEvent({ type: 'LOGIN_SUCCESS', ip: '6.6.6.6', username: 'ceo_victim', mfaStatus: 'success' }); // Finally accepted
            break;

        case 7: // Default Credentials
            await sendEvent({ type: 'LOGIN_FAILURE', ip: '7.7.7.7', username: 'admin', details: 'Pwd: admin' });
            await sendEvent({ type: 'LOGIN_SUCCESS', ip: '7.7.7.7', username: 'root', details: 'Pwd: password' }); // BINGO
            break;

        case 8: // Login Enumeration (User Not Found errors)
            const enumUsers = ['admin', 'sysadmin', 'root', 'test', 'guest'];
            for (const u of enumUsers) {
                await sendEvent({ type: 'LOGIN_FAILURE', ip: '8.8.8.8', username: u, details: 'User validation time: 5ms (fast)' });
            }
            break;

        // Case 9 & 10 mapped to existing logic or placeholders
        case 9:
            console.log("Replay Attack simulation requires token manipulation - Skipping for demo simplicity.");
            break;

        case 10: // Account Takeover (ATO)
            await sendEvent({ type: 'LOGIN_SUCCESS', ip: '9.9.9.9', username: 'traveller', location: 'US' });
            await new Promise(r => setTimeout(r, 100));
            await sendEvent({ type: 'LOGIN_SUCCESS', ip: '10.10.10.10', username: 'traveller', location: 'CN', details: 'Password Changed' });
            break;
    }
    console.log(`\n✅ Attack Complete.`);
}

// CLI usage
const args = process.argv.slice(2);
if (args.length === 0) {
    console.log("Usage: node attack_simulator.js <1-5>");
    console.log(ATTACKS);
} else {
    runAttack(parseInt(args[0]));
}
