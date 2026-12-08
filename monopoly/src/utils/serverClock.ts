/**
 * Keeps the browser's clock aligned with the server's clock.
 * Server timestamps (match start, turn deadlines, pause) are in server time,
 * so countdowns and the "Start bonus" state must be computed against server time,
 * not against whatever the device clock says.
 */
let offsetMs = 0;

export function syncServerClock(serverNow: number, receivedAt = Date.now()): void {
  offsetMs = serverNow - receivedAt;
}

export function serverNowMs(): number {
  return Date.now() + offsetMs;
}
