"use strict";
(function(){
 const root=document.getElementById('gate');if(!root)return;
 const text=root.querySelector('[data-load-status]'),bar=root.querySelector('[data-load-bar]'),actions=root.querySelector('[data-load-actions]');
 let timeout;
 window.kknLoad=(message,percent,error=false)=>{
  if(text)text.textContent=message;if(bar){bar.style.width=Math.max(0,Math.min(100,percent))+'%';bar.parentElement.setAttribute('aria-valuenow',String(percent))}
  root.classList.toggle('is-error',error);if(actions)actions.hidden=!error;
  clearTimeout(timeout);if(!error&&percent<100)timeout=setTimeout(()=>{if(document.body.classList.contains('locked'))window.kknLoad('Koneksi membutuhkan waktu lebih lama. Coba ulang atau kembali ke login.',percent,true)},20000);
 };
 window.kknLoad('Memuat konfigurasi dan koneksi…',12);
})();
