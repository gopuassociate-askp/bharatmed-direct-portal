// Shared free-Gemini helper: several keys with a one-hour rest after a limit error, structured JSON replies.
const GEM_MODEL = process.env.TALK_GEMINI_MODEL || 'gemini-flash-latest';
const gs = x => Array.isArray(x) ? x : [];
function toGemini(sch) {
  if (Array.isArray(sch)) return sch.map(toGemini);
  if (!sch || typeof sch !== 'object') return sch;
  const o = {};
  for (const [k, v] of Object.entries(sch)) { if (k === 'description' && false) continue; o[k] = k === 'type' ? String(v).toUpperCase() : toGemini(v); }
  return o;
}
const gemKeys = () => String(process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || '').split(',').map(x => x.trim()).filter(Boolean);
const cool = new Map(); let rot = 0, lastGem = { ok: null, at: 0, why: '' };
async function askGemini(system, user, schema, opts) {
  const keys = gemKeys().filter(k => !(cool.get(k) > Date.now()));
  if (!keys.length) { lastGem = { ok: false, at: Date.now(), why: 'all keys at their limit' }; throw new Error('gemini limit on all keys'); }
  for (let n = 0; n < keys.length; n++) {
    const k = keys[(rot + n) % keys.length];
    try { const out = await askGeminiWith(k, system, user, schema, opts || {}); rot = (rot + n) % keys.length; lastGem = { ok: true, at: Date.now(), why: '' }; return out; }
    catch (e) { if (/ 429| 403/.test(e.message)) cool.set(k, Date.now() + 3600e3); lastGem = { ok: false, at: Date.now(), why: e.message }; }
  }
  throw new Error('gemini failed: ' + lastGem.why);
}
async function askGeminiWith(apiKey, system, user, schema, opts) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEM_MODEL}:generateContent`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: Array.isArray(user) ? user : [{ text: user }] }], generationConfig: { responseMimeType: 'application/json', responseSchema: toGemini(schema), temperature: 0.3, maxOutputTokens: (schema && schema._max) || 800, ...(opts.think !== undefined && !opts.noThink ? { thinkingConfig: { thinkingBudget: opts.think } } : {}) } }),
    signal: AbortSignal.timeout(opts.timeout || 20000)
  });
  if (r.status === 400 && opts.think !== undefined && !opts.noThink) return askGeminiWith(apiKey, system, user, schema, { ...opts, noThink: true }); // this model does not take a thinking setting
  if (!r.ok) throw new Error('gemini ' + r.status);
  const j = await r.json();
  const txt = ((j.candidates || [])[0] || {}).content;
  const um = j.usageMetadata || {};
  return { out: JSON.parse(gs(txt && txt.parts).map(p => p.text || '').join('')), usage: { inTok: um.promptTokenCount || 0, outTok: (um.candidatesTokenCount || 0) + (um.thoughtsTokenCount || 0) } };
}

const status = () => ({ ok: lastGem.ok, why: lastGem.why, keys: gemKeys().length, atLimit: gemKeys().filter(k => cool.get(k) > Date.now()).length });
module.exports = { GEM_MODEL, gemKeys, askGemini, status };
