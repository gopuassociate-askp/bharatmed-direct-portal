// Records how many tokens each AI call used (no patient text). Goes to the log and to your server (QA_SINK_URL).
module.exports = async function report(rec) {
  const row = { kind: 'usage', t: new Date().toISOString().slice(0, 10), ...rec };
  console.log('USAGE ' + JSON.stringify(row));
  const url = process.env.QA_SINK_URL;
  if (!url) return;
  try { await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-sink-key': process.env.QA_SINK_KEY || '' }, body: JSON.stringify(row), signal: AbortSignal.timeout(3000) }); } catch (e) { /* ignore */ }
};
