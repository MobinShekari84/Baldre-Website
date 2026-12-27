// Keep the session and CSRF cookies on the frontend origin.
export const dynamic = 'force-dynamic';

async function account(request: Request) {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';
  const headers = new Headers();
  for (const name of ['content-type', 'origin', 'referer', 'x-csrftoken']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const cookies = request.headers.get('cookie')?.split(';')
    .map(item => item.trim()).filter(item => /^(sessionid|csrftoken)=/.test(item));
  if (cookies?.length) headers.set('cookie', cookies.join('; '));

  const outgoing = new Headers({'Cache-Control': 'private, no-store'});
  try {
    const result = await fetch(base.replace(/\/+$/, '') + '/account/', {
      method: request.method, headers, cache: 'no-store', redirect: 'error',
      body: request.method === 'POST' ? await request.arrayBuffer() : undefined,
      signal: AbortSignal.timeout(10000),
    });
    for (const cookie of result.headers.getSetCookie()) outgoing.append('Set-Cookie', cookie);
    if (!result.headers.get('content-type')?.includes('application/json')) {
      return Response.json({}, {status: result.ok ? 502 : result.status, headers: outgoing});
    }
    outgoing.set('Content-Type', 'application/json');
    return new Response(result.body, {status: result.status, headers: outgoing});
  } catch {
    return Response.json({error: 'Account service unavailable'}, {status: 502, headers: outgoing});
  }
}

export {account as GET, account as POST};
