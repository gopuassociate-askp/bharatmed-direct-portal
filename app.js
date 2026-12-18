// Offers "Install app" in browsers that support it. No browser is forced.
(()=>{
  if(/BharatMedApp/.test(navigator.userAgent))return;
  const bar=(text,act)=>{
    const d=document.createElement('div');d.id='bm-bar';d.className='notranslate';
    d.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483647;display:flex;gap:8px';
    const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=act;
    b.style.cssText='flex:1;min-height:52px;border:0;border-radius:14px;background:#9a3412;color:#fff;font:600 16px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25)';
    const x=document.createElement('button');x.type='button';x.textContent='✕';x.setAttribute('aria-label','Close');x.onclick=()=>d.remove();
    x.style.cssText='width:48px;border:1px solid #fed7aa;border-radius:14px;background:#fff;color:#9a3412;font-size:18px';
    d.append(b,x);document.getElementById('bm-bar')?.remove();document.body.appendChild(d);
  };
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();
    bar('📲 App install करें / Install app',async()=>{document.getElementById('bm-bar').remove();e.prompt()})});
  addEventListener('appinstalled',()=>document.getElementById('bm-bar')?.remove());
})();
