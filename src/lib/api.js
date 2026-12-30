export async function api(path, options = {}) {
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) };
  if (options.admin) headers['X-NR-Request'] = 'admin';
  const response = await fetch(path, {
    ...options,
    headers,
    credentials: 'same-origin',
    body: options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'The request could not be completed.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export function phoneHref(settings) {
  return `tel:${settings?.phoneInternational || '+27720738578'}`;
}

export function whatsappHref(settings, message = 'Hello Nina Reed Plumbing & Civils Supplies, I would like to enquire about plumbing or civil materials.') {
  const number = settings?.whatsappInternational || '27720738578';
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function directionsHref(settings) {
  const address = settings?.address || 'Plot 5, Sandpark, Unit 6 Kya Sand Rd, Kya Sand, Randburg, 1748, South Africa';
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}

export function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-ZA', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
}

export function cx(...classes) {
  return classes.filter(Boolean).join(' ');
}
