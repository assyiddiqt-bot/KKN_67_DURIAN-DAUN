"use strict";
window.KKN_DIVISIONS=['Ketua','Wakil Ketua','Sekretaris','Bendahara','Perlengkapan','Humas','PDD / Dokumentasi','Konsumsi','Acara','Lainnya'];
window.kknClient=null;
window.KKN_ERROR='';
window.kknAlias=nim=>nim+'@kkn67.example.com';
try {
 const raw=window.KKN_CONFIG;
 const c=raw&&{url:raw.url,publishableKey:raw.publishableKey||raw.Publishablekey||raw.publishablekey||raw.anonKey||raw.key};
 if(!c)throw Error('File config.js tidak ditemukan.');
 if(!window.supabase?.createClient)throw Error('Library Supabase tidak berhasil dimuat. Periksa supabase-sdk.js.');
 if(c && /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(c.url) && c.publishableKey && c.publishableKey!=='ISI_PUBLISHABLE_KEY' && !c.publishableKey.startsWith('sb_secret_') && window.supabase){
   if(c.publishableKey.split('.').length===3 && JSON.parse(atob(c.publishableKey.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role!=='anon')throw Error('Gunakan anon key saja.');
   window.kknClient=window.supabase.createClient(c.url,c.publishableKey);
 }else throw Error('Project URL atau Publishable Key belum sesuai. Periksa config.js.');
}catch(e){window.KKN_ERROR=e.message;console.error('KKN:',e.message);}
