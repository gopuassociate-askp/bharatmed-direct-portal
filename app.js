// Opens the site in Chrome when it was opened inside another app (Android), and offers "Install app".
(()=>{
  const ua=navigator.userAgent;
  const bar=(text,act)=>{
    const d=document.createElement('div');d.id='bm-bar';d.className='notranslate';
    d.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483647;display:flex;gap:8px';
    const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=act;
    b.style.cssText='flex:1;min-height:52px;border:0;border-radius:14px;background:#9a3412;color:#fff;font:600 16px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25)';
    const x=document.createElement('button');x.type='button';x.textContent='✕';x.setAttribute('aria-label','Close');x.onclick=()=>d.remove();
    x.style.cssText='width:48px;border:1px solid #fed7aa;border-radius:14px;background:#fff;color:#9a3412;font-size:18px';
    d.append(b,x);document.getElementById('bm-bar')?.remove();document.body.appendChild(d);
  };
  if(/Android/i.test(ua)&&/; wv\)|WhatsApp|Instagram|FBAN|FBAV|Line\/|GSA\//.test(ua)){
    const go=()=>{location.href='intent://'+location.host+location.pathname+location.search+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(location.href)+';end'};
    bar('Chrome में खोलें / Open in Chrome',go);
    try{if(!sessionStorage.getItem('bm-tried')){sessionStorage.setItem('bm-tried','1');go()}}catch(e){}
    return;
  }
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();
    bar('📲 App install करें / Install app',async()=>{document.getElementById('bm-bar').remove();e.prompt()})});
  addEventListener('appinstalled',()=>document.getElementById('bm-bar')?.remove());
})();
