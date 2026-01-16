import { NextResponse } from 'next/server';

interface SecurityEvent {
    timestamp: string;
    type: string;
    severity?: string;
    ip: string;
    username?: string;
    details?: string;
    // Phase 5: New Fields
    userAgent?: string;
    sessionId?: string;
    location?: string; // e.g. "US", "CN"
    mfaStatus?: 'challenged' | 'success' | 'failed' | 'bypass';
    deviceFingerprint?: string;
}

// --- IN-MEMORY DATABASE (Resets on restart) ---
// In a real app, this would be Redis or SQL.
let EVENTS: SecurityEvent[] = [];
let BLOCKED_IPS = new Set<string>();
const ALERT_THRESHOLD = 3; // 3 failed attempts = Alert
const TIME_WINDOW_MS = 30000; // 30 seconds

export async function GET() {
    // Return all events and blocked IPs to the dashboard
    return NextResponse.json({
        events: EVENTS,
        blockedIps: Array.from(BLOCKED_IPS)
    });
}

export async function POST(request: Request) {
    try {
        const event = await request.json();

        // Add server-side timestamp if missing
        if (!event.timestamp) event.timestamp = new Date().toISOString();

        // 1. Store the raw event
        EVENTS.unshift(event); // Add to top
        if (EVENTS.length > 100) EVENTS.pop(); // Keep last 100

        // 2. DETECTION LOGIC (Rule Engine)
        const now = new Date();
        const twoMinAgo = new Date(now.getTime() - 120000);

        // Helper: Get events in time window
        const recentEvents = EVENTS.filter(e => new Date(e.timestamp) > twoMinAgo);

        const alerts: SecurityEvent[] = [];

        // [Rule 1] Brute Force: > 5 failures from single IP
        const failuresFromIp = recentEvents.filter(e => e.ip === event.ip && e.type === 'LOGIN_FAILURE').length;
        if (failuresFromIp > 5 && !EVENTS.find(e => e.type === 'ALERT' && e.details?.includes('Brute Force') && e.ip === event.ip)) {
            alerts.push({
                timestamp: now.toISOString(), type: 'ALERT', severity: 'High', ip: event.ip,
                details: `Brute Force: ${failuresFromIp} failures from IP`
            });
        }

        // [Rule 2] Password Spraying: 1 Password (simulated by same hash/length) on > 3 Users from 1 IP
        // Simplified: Check if 1 IP has failed on > 3 unique usernames
        const uniqueUsersTargeted = new Set(recentEvents.filter(e => e.ip === event.ip && e.type === 'LOGIN_FAILURE').map(e => e.username));
        if (uniqueUsersTargeted.size >= 3) {
            alerts.push({
                timestamp: now.toISOString(), type: 'ALERT', severity: 'Critical', ip: event.ip,
                details: `Password Spraying: Targeting ${uniqueUsersTargeted.size} users`
            });
        }

        // [Rule 3] Credential Stuffing: High volume of mixed logins (Success + Fail) from 1 IP
        // Simplification: If IP has > 5 logins and Success Rate is < 50% but > 0%
        const eventsFromIp = recentEvents.filter(e => e.ip === event.ip);
        const successes = eventsFromIp.filter(e => e.type === 'LOGIN_SUCCESS').length;
        const fails = eventsFromIp.filter(e => e.type === 'LOGIN_FAILURE').length;
        if (successes > 0 && fails > 5) {
            alerts.push({
                timestamp: now.toISOString(), type: 'ALERT', severity: 'Critical', ip: event.ip,
                details: `Credential Stuffing: Mixed success/fail pattern detected`
            });
        }

        // [Rule 4] Account Takeover (ATO): Success from New Location (Mocked)
        // We assume 'Unknown' location + Success is suspicious if we had previous history (not implemented fully without DB)
        if (event.type === 'LOGIN_SUCCESS' && event.location === 'Unknown') {
            // Mock logic: In real usage, compare to user's "Home" location
        }

        // [Rule 5] MFA Fatigue: > 5 MFA Challenges then 1 Success
        if (event.mfaStatus === 'success') {
            const challenges = recentEvents.filter(e =>
                e.ip === event.ip &&
                e.username === event.username &&
                e.type === 'MFA_CHALLENGE'
            ).length;
            if (challenges > 5) {
                alerts.push({
                    timestamp: now.toISOString(), type: 'ALERT', severity: 'High', ip: event.ip,
                    details: `MFA Fatigue: ${challenges} pushes sent before approval`
                });
            }
        }

        // [Rule 6] Session Hijacking (Already implemented)

        // [Rule 7] Default Credentials
        if (event.details?.includes('admin') || event.details?.includes('password')) {
            if (event.username === 'admin' || event.username === 'root') {
                alerts.push({
                    timestamp: now.toISOString(), type: 'ALERT', severity: 'Critical', ip: event.ip,
                    details: `Default Credentials Used: ${event.username}:${event.details}`
                });
            }
        }
        if (event.sessionId) {
            const otherIpsForSession = recentEvents.find(e => e.sessionId === event.sessionId && e.ip !== event.ip);
            if (otherIpsForSession) {
                alerts.push({
                    timestamp: now.toISOString(), type: 'ALERT', severity: 'High', ip: event.ip,
                    details: `Session Hijacking: Session ${event.sessionId.substr(0, 4)}... used from multiple IPs`
                });
            }
        }

        // [Rule 7] Default Credentials: using admin/admin, root/root
        if (event.type === 'LOGIN_FAILURE' || event.type === 'LOGIN_SUCCESS') {
            const defaults = ['admin:admin', 'root:password', 'admin:123456'];
            // Assume we need password in log for this, but simplistic approach:
            if (event.username === 'root' || (event.username === 'admin' && event.details?.includes('Default'))) {
                // Mock trigger
            }
        }

        // [Rule 8] Login Enumeration: High failure rate with User Not Found (need app to send specific error codes)

        // [Rule 9] Replay Attack: Same Token/Signature (Simulate by checking if exact timestamp+details dupes exist)
        // Skipped for simplicity in this demo.

        // [Rule 10] Bot Attack: High Speed (> 10 events / sec) or fast sequence from IP
        if (eventsFromIp.length > 20) { // Very noisy IP in 2 mins
            alerts.push({
                timestamp: now.toISOString(), type: 'ALERT', severity: 'Medium', ip: event.ip,
                details: `Bot Attack: High velocity traffic from IP`
            });
        }

        // PROCESS ALERTS
        for (const alert of alerts) {
            // Deduplicate alerts
            const exists = EVENTS.find(e =>
                e.type === 'ALERT' &&
                e.details === alert.details &&
                new Date(e.timestamp).getTime() > Date.now() - 5000 // 5 sec debounce
            );

            if (!exists) {
                EVENTS.unshift(alert);
                BLOCKED_IPS.add(alert.ip);
                console.log(`[SOC] ALERT: ${alert.details}`);
            }
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Invalid Data' }, { status: 400 });
    }
}

export async function DELETE() {
    EVENTS = [];
    BLOCKED_IPS.clear();
    console.log("[SYSTEM] In-memory database cleared.");
    return NextResponse.json({ success: true, message: "System Reset Complete" });
}
