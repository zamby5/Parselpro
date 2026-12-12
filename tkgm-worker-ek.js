/* DroneParsel — TKGM Analiz proxy eki (yalnızca tarayıcı CORS engeli verirse gerekir).
   Mevcut Worker kodunuzda hiçbir şeyi silmeyin:
   1) Bu fonksiyonu dosyanın üstüne ekleyin.
   2) fetch(request, ...) işleyicisinin İLK satırına şunu ekleyin:
        if (new URL(request.url).pathname === '/tkgm') return tkgmProxy(request);              */
async function tkgmProxy(request) {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS' };
  if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
  const p = new URL(request.url).searchParams.get('p') || '';
  const ok = /^(analiz\/analizTip|idariYapi\/ilListe|idariYapi\/ilceListe\/\d+|analiz\?AnalizTip=\d+&Yil=\d{4}&IlId=\d+(&IlceId=\d+)?)$/;
  if (request.method !== 'GET' || !ok.test(p)) return new Response('Gecersiz istek', { status: 400, headers: cors });
  const opt = { headers: { Accept: 'application/json' }, cf: { cacheTtlByStatus: { '200-299': 86400 } } };
  let r = await fetch('https://cbsapi.tkgm.gov.tr/megsiswebapi.v3.1/api/' + p, opt);
  if (!r.ok) r = await fetch('https://cbsservis.tkgm.gov.tr/megsiswebapi.v3/api/' + p, opt);
  return new Response(r.body, {
    status: r.status,
    headers: { ...cors, 'Content-Type': r.headers.get('Content-Type') || 'application/json' }
  });
}
