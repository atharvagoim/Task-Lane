export async function api(path, { method = 'GET', body } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'tasklane' },
    body: body && JSON.stringify(body),
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    // An expired session sends the user back to the login screen.
    if (response.status === 401 && path !== '/auth/login') window.dispatchEvent(new Event('signed-out'));
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

const pad = (n) => String(n).padStart(2, '0');
export const toLocalInput = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
