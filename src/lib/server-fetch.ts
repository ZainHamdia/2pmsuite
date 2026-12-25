/*
  server-fetch: standardized fetch wrapper for API routes with detailed logging.
  - Logs method, URL, headers (Authorization masked), and request body (redacted)
  - Logs response status and response body preview (redacted)
  - Returns the original Response
*/

type HeadersLike = Headers | Record<string, string> | Array<[string, string]>;

function normalizeHeaders(headers?: HeadersLike): Record<string, string> {
  const out: Record<string, string> = {};
  if (!headers) return out;
  if (headers instanceof Headers) {
    headers.forEach((value, key) => { out[key] = value; });
    return out;
  }
  if (Array.isArray(headers)) {
    for (const [key, value] of headers) out[key.toLowerCase()] = String(value);
    return out;
  }
  for (const key of Object.keys(headers)) {
    out[key.toLowerCase()] = String((headers as Record<string, string>)[key]);
  }
  return out;
}

function maskToken(token?: string): string {
  if (!token) return '(none)';
  return token.length <= 12 ? token.replace(/.(?=.{4})/g, '*') : `${token.slice(0, 8)}...${token.slice(-4)}`;
}

function redactValue(key: string, value: unknown): unknown {
  const sensitive = /(authorization|password|token|cookie|secret|api[_-]?key|access[_-]?key)/i;
  if (sensitive.test(key)) return '[REDACTED]';
  return value;
}

function redactObject(obj: any): any {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(v => redactObject(v));
  const out: Record<string, any> = {};
  for (const k of Object.keys(obj)) out[k] = redactValue(k, redactObject(obj[k]));
  return out;
}

async function serializeBody(body: any): Promise<any> {
  if (!body) return null;
  // If body is a string, try to parse JSON
  if (typeof body === 'string') {
    try { return redactObject(JSON.parse(body)); } catch { return body.length > 2000 ? `${body.slice(0, 2000)}...` : body; }
  }
  // FormData: log fields (not file contents)
  if (typeof FormData !== 'undefined' && body instanceof FormData) {
    const entries: Record<string, any> = {};
    for (const [key, val] of body.entries()) {
      if (typeof val === 'string') {
        entries[key] = redactValue(key, val);
      } else {
        entries[key] = `[File:${(val as File).name || 'blob'}]`;
      }
    }
    return entries;
  }
  // URLSearchParams
  if (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams) {
    const out: Record<string, string> = {};
    body.forEach((v, k) => { out[k] = String(redactValue(k, v)); });
    return out;
  }
  // JSON-like
  if (typeof body === 'object') return redactObject(body);
  return String(body);
}

export async function serverFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const method = init?.method || 'GET';
  const url = typeof input === 'string' ? input : (input as URL).toString();
  const headersObj = normalizeHeaders(init?.headers as HeadersLike);
  if (headersObj['authorization']?.startsWith('Bearer ')) {
    const raw = headersObj['authorization'].slice(7);
    headersObj['authorization'] = `Bearer ${maskToken(raw)}`;
  }

  const bodyPreview = await serializeBody(init?.body);

  try {
    console.log('serverFetch - request:', { method, url, headers: headersObj, body: bodyPreview });
  } catch {
    console.log('serverFetch - request (unable to log body)');
  }

  const response = await fetch(input, init);

  try {
    const text = await response.clone().text();
    let body: any = text;
    try { body = redactObject(JSON.parse(text)); } catch { /* keep text */ }
    console.log('serverFetch - response:', { status: response.status, body });
  } catch {
    console.log('serverFetch - response (unable to preview body)', { status: response.status });
  }

  return response;
}

export default serverFetch;


