"use strict";
window.KKN_DIVISIONS=['Ketua','Wakil Ketua','Sekretaris','Bendahara','Perlengkapan','Humas','PDD / Dokumentasi','Konsumsi','Acara','Lainnya'];
window.kknClient=null;
window.kknAlias=nim=>nim+'@kkn67.example.com';
try {
 const c=window.KKN_CONFIG;
 if(c && /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(c.url) && c.publishableKey && c.publishableKey!=='ISI_PUBLISHABLE_KEY' && !c.publishableKey.startsWith('sb_secret_') && window.supabase){
   if(c.publishableKey.split('.').length===3 && JSON.parse(atob(c.publishableKey.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role!=='anon')throw Error('Gunakan anon key saja.');
   window.kknClient=window.supabase.createClient(c.url,c.publishableKey);
 }
}catch(e){console.error('Konfigurasi Supabase tidak valid.');}
