const formUrl = 'https://docs.google.com/forms/d/e/1FAIpQLSeXzWeCwNolbryXMLslDbYWmIhW9H4RcTJ2Oe2_jjmO5K3UUQ/';
const answers = new Set(['Ja!', 'Nej, jag kan inte närvara tyvärr']);
const fields = {
  name: 'entry.1498135098',
  email: 'entry.624775147',
  ceremony: 'entry.877086558',
  dinner: 'entry.1424661284',
  diet: 'entry.2606285'
};

function result(status, accepted = false, useGoogle = false) {
  return Response.json({ accepted, useGoogle }, { status, headers: { 'Cache-Control': 'no-store' } });
}

async function readFormState() {
  const page = await fetch(formUrl + 'viewform?hl=en', { signal: AbortSignal.timeout(6000) });
  if (new URL(page.url || formUrl).hostname === 'accounts.google.com') return { state: 'signin' };
  if (!page.ok) return { state: 'unavailable' };
  const markup = await page.text();
  const nativeForm = markup.match(/<form\b[^>]*\bid="mG61Hd"[^>]*>([\s\S]*?)<\/form>/)?.[1];
  if (!nativeForm) return { state: 'unavailable' };
  const nameInput = nativeForm.match(/<input\b(?=[^>]*\btype="text")(?=[^>]*\srequired(?:=|\s|>))[^>]*>/)?.[0];
  if (!nameInput) return { state: 'unavailable' };
  if (/\sdisabled(?:=|\s|>)/.test(nameInput)) return { state: 'signin' };
  const session = nativeForm.match(/name="fbzx"\s+value="(-?\d+)"/)?.[1];
  return session ? { state: 'open', session } : { state: 'unavailable' };
}

async function formStatus() {
  let state = 'unavailable';
  try {
    ({ state } = await readFormState());
  } catch {
    // Guests can still open the original form directly.
  }
  return Response.json({ state }, { headers: { 'Cache-Control': 'no-store' } });
}

async function submitRsvp(request) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  if (request.headers.get('Sec-Fetch-Site') === 'cross-site') return result(403);
  if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) return result(415);
  const input = new URLSearchParams(await request.text());
  const payload = new URLSearchParams();
  for (const key of Object.values(fields)) payload.set(key, (input.get(key) || '').trim());
  if (!payload.get(fields.name) || !/^[^\s@]+@[^\s@]+$/.test(payload.get(fields.email))
      || !answers.has(payload.get(fields.ceremony)) || !answers.has(payload.get(fields.dinner))) return result(400);

  // Use the current session values supplied by the published, single-page Google Form.
  let attempted = false;
  try {
    const { state, session } = await readFormState();
    if (state !== 'open') return result(503, false, true);
    payload.set('fbzx', session);
    payload.set('partialResponse', JSON.stringify([null, null, session]));
    payload.set('fvv', '1');
    payload.set('pageHistory', '0');
    payload.set('submissionTimestamp', String(Date.now()));
    for (const key of [fields.ceremony, fields.dinner]) payload.set(key + '_sentinel', '');

    attempted = true;
    const google = await fetch(formUrl + 'formResponse?hl=en', {
      method: 'POST', body: payload, redirect: 'manual', signal: AbortSignal.timeout(15000)
    });
    if (!google.ok) return result(502);
    const receipt = await google.text();
    const visibleReceipt = receipt.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    const confirmed = /class="[^"]*\bvHW8K\b|[?&]usp=form_confirm\b|Your response has been recorded\.|>\s*Thank you for your response\.\s*</i.test(visibleReceipt);
    if (!confirmed || /<form\b[^>]*\bid="mG61Hd"/.test(receipt)) return result(502);
    return result(200, true);
  } catch {
    return result(502, false, !attempted);
  }
}

export const config = { path: ['/osa/svar', '/osa/status'] };

export default function handleOsa(request) {
  const path = new URL(request.url).pathname;
  if (path === '/osa/svar') return submitRsvp(request);
  if (path === '/osa/status' && request.method === 'GET') return formStatus();
  return new Response(null, { status: 405 });
}
