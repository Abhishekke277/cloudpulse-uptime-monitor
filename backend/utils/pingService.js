function isPrivateOrLoopbackHost(url) {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.toLowerCase();
    // Loopback
    if (hostname === 'localhost' || hostname === '::1') return true;
    // IPv4 loopback
    if (/^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true;
    // Private ranges
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true;
    if (/^172\.(1[6-9]|2[0-9]|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true;
    if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true;
    // Link-local
    if (/^fe80::/.test(hostname)) return true;
    // IPv4-mapped IPv6 for loopback
    if (/^::ffff:127\.0\.0\.1/.test(hostname)) return true;
    // IPv4 link-local (169.254.x.x)
    if (/^169\.254\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true;
    return false;
  } catch {
    return false;
  }
}

/**
 * Validate that url is a proper http/https URL and not a private/loopback/SSRF risk.
 * Throws a descriptive error if invalid.
 */
export function validateUrl(url) {
  if (typeof url !== 'string' || url.trim().length === 0) {
    throw new Error('URL must be a non-empty string');
  }
  // Basic scheme check
  if (!/^https?:\/\/.+/.test(url)) {
    throw new Error('URL must start with http:// or https://');
  }
  // Block private/loopback addresses to prevent SSRF
  if (isPrivateOrLoopbackHost(url)) {
    throw new Error('URL points to a local/private address (SSRF blocked)');
  }
}

export const checkEndpointHealth = async (url, expectedStatus = 200, timeoutMs = 5000) => {
  validateUrl(url);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  const startTime = performance.now();

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: { 'User-Agent': 'CloudPulse-Monitor/1.0' },
      // Do not follow redirects to avoid SSRF via open redirect chains
      redirect: 'error',
    });

    clearTimeout(timeoutId);
    const latencyMs = Math.round(performance.now() - startTime);
    const isUp = response.status === expectedStatus;

    return {
      isUp,
      statusCode: response.status,
      latencyMs,
      errorMessage: isUp ? null : `Expected ${expectedStatus}, received ${response.status}`,
    };
  } catch (error) {
    clearTimeout(timeoutId);
    const latencyMs = Math.round(performance.now() - startTime);

    let message = error.message;
    if (error.name === 'AbortError') {
      message = `Request timed out after ${timeoutMs}ms`;
    } else if (error.cause?.code === 'ENOTFOUND') {
      message = 'DNS lookup failed (Domain not found)';
    } else if (error.cause?.code === 'ECONNREFUSED') {
      message = 'Connection refused by target server';
    } else if (error.message && error.message.includes('Invalid URL')) {
      message = 'Invalid URL provided';
    }

    return {
      isUp: false,
      statusCode: null,
      latencyMs,
      errorMessage: message,
    };
  }
};