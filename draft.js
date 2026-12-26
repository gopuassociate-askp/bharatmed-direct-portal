// Draft banner for knowledge pages: version, last update, and a button to load the newest copy.
(()=>{const V='Draft v22 · 26 Dec 2026, 08:30';
const d=document.createElement('div');d.className='notranslate';
d.style.cssText='background:#fff7ed;border-bottom:1px solid #fed7aa;color:#7c2d12;font:14px/1.4 system-ui,sans-serif;padding:8px 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between';
d.innerHTML='<span><b>Draft, under review by doctors.</b> General information only. '+V+'</span>';
const b=document.createElement('button');b.type='button';b.textContent='↻ Load newest version';
b.style.cssText='border:1px solid #9a3412;background:#fff;color:#9a3412;border-radius:10px;padding:6px 12px;font:600 14px system-ui,sans-serif';
b.onclick=async()=>{try{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();for(const k of await caches.keys())await caches.delete(k)}catch(e){}
location.href=location.pathname+'?v='+Date.now()};
d.appendChild(b);document.body.insertBefore(d,document.body.firstChild)})();
