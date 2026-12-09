const DEVICE_COOKIE_NAME = 'equitylens_device_id';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 tahun

export function getDeviceId(): string {
  if (typeof window === 'undefined') {
    throw new Error('getDeviceId can only run in the browser');
  }

  const existingCookie = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith(`${DEVICE_COOKIE_NAME}=`));

  if (existingCookie) {
    return decodeURIComponent(existingCookie.split('=')[1]);
  }

  function generateDeviceId(): string {
    if (typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }

    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);

    // UUID v4
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'));

    return [
      hex.slice(0, 4).join(''),
      hex.slice(4, 6).join(''),
      hex.slice(6, 8).join(''),
      hex.slice(8, 10).join(''),
      hex.slice(10, 16).join(''),
    ].join('-');
  }

  const deviceId = generateDeviceId();

  document.cookie = [
    `${DEVICE_COOKIE_NAME}=${encodeURIComponent(deviceId)}`,
    `Max-Age=${COOKIE_MAX_AGE}`,
    'Path=/',
    'SameSite=Lax',
    ...(window.location.protocol === 'https:' ? ['Secure'] : []),
  ].join('; ');

  return deviceId;
}
