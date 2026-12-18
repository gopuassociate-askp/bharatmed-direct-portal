// Asks your server whether today's Claude budget is used up. If the server cannot be reached, answers are allowed
// (per-IP limits and the in-memory cap still apply) so patients are not locked out by a network problem.
let n = 0, day = '';
module.exports = async function claudeAllowed() {
  const d = new Date().toISOString().slice(0, 10);
  if (d !== day) { day = d; n = 0; }
  if (++n > (+process.env.CLAUDE_INSTANCE_CAP || 400)) return false;
  const url = process.env.QA_SINK_URL;
  if (!url || process.env.CLAUDE_OFF === '1') return process.env.CLAUDE_OFF !== '1';
  try {
    const r = await fetch(url.replace(/\/qa$/, '/budget'), { method: 'POST', headers: { 'content-type': 'application/json', 'x-sink-key': process.env.QA_SINK_KEY || '' }, body: '{}', signal: AbortSignal.timeout(1500) });
    if (!r.ok) return true;
    return !!(await r.json()).allow;
  } catch (e) { return true; }
};
