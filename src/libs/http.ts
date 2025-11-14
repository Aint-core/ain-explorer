import fetch from 'cross-fetch';

function withTimeout(ms = 10000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, cancel: () => clearTimeout(id) };
}

export async function fetchData<T>(url: string, adapter: (source: any) => Promise<T>): Promise<T> {
  const t = withTimeout();
  try {
    const response = await fetch(url, {
      mode: 'cors',
      referrerPolicy: 'origin-when-cross-origin',
      headers: { Accept: 'application/json' },
      signal: t.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status} ${response.statusText} at ${url}`);
    }
    const data = await response.json();
    return adapter(data);
  } catch (err: any) {
    const msg = err?.name === 'AbortError' ? 'Request timeout' : err?.message || String(err);
    throw new Error(`Network request failed at ${url}: ${msg}`);
  } finally {
    t.cancel();
  }
}

// Usage:
/*
const userAdapter = (source: any): User => {
  return {
    id: source.id,
    name: source.name,
    email: source.email,
  };
};
try {
  const userData = await fetchData<User>("https://jsonplaceholder.typicode.com/users/1", userAdapter);
  console.log(userData); // Output: { id: 1, name: "Leanne Graham", email: "Sincere@april.biz" }
} catch (error) {
  console.error(error.message);
}
// */
export async function get(url: string) {
  const t = withTimeout();
  try {
    const res = await fetch(url, {
      mode: 'cors',
      referrerPolicy: 'origin-when-cross-origin',
      headers: { Accept: 'application/json' },
      signal: t.signal,
    });
    if (!res.ok) throw new Error(`HTTP error ${res.status} ${res.statusText}`);
    return res.json();
  } catch (err: any) {
    const msg = err?.name === 'AbortError' ? 'Request timeout' : err?.message || String(err);
    throw new Error(`Network request failed at ${url}: ${msg}`);
  } finally {
    t.cancel();
  }
}

export async function getB(url: string) {
  const t = withTimeout();
  try {
    const res = await fetch(url, {
      mode: 'cors',
      referrerPolicy: 'origin-when-cross-origin',
      headers: { Accept: '*/*' },
      signal: t.signal,
    });
    if (!res.ok) throw new Error(`HTTP error ${res.status} ${res.statusText}`);
    return res.arrayBuffer();
  } catch (err: any) {
    const msg = err?.name === 'AbortError' ? 'Request timeout' : err?.message || String(err);
    throw new Error(`Network request failed at ${url}: ${msg}`);
  } finally {
    t.cancel();
  }
}

export async function post(url: string, data: any) {
  const t = withTimeout();
  try {
    const response = await fetch(url, {
      method: 'POST',
      mode: 'cors',
      referrerPolicy: 'origin-when-cross-origin',
      headers: {
        'Content-Type': 'application/json',
        Accept: '*/*',
      },
      body: JSON.stringify(data),
      signal: t.signal,
    });
    if (!response.ok) throw new Error(`HTTP error ${response.status} ${response.statusText}`);
    return response.json();
  } catch (err: any) {
    const msg = err?.name === 'AbortError' ? 'Request timeout' : err?.message || String(err);
    throw new Error(`Network request failed at ${url}: ${msg}`);
  } finally {
    t.cancel();
  }
}
