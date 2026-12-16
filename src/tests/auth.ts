export function makeToken(expiresInSeconds = 3600): string {
  const payload = {
    id: "user1",
    type: "auth",
    exp: Math.floor(Date.now() / 1000) + expiresInSeconds,
  };
  return `${btoa("{}")}.${btoa(JSON.stringify(payload))}.signature`;
}
