"use strict";
const morePages=[['calendar-v3','Kalender & Pengingat','calendar'],['checkin-v3','Absensi Digital','check'],['storage-v3','Arsip File','media'],['label-v3','Label QR Inventaris','box'],['print-v3','Laporan Cetak','report'],['posts-v3','Publikasi Desa','media'],['audit-v3','Riwayat Aktivitas','log']];
navGroups.push(['FITUR TAMBAHAN',morePages]);navs.push(...morePages.map(([k,t])=>[k,t]));
const priorRenderV3=render,priorActV3=act;
let monthV3=dateKey().slice(0,7),extrasV3={},extraLoading=false,qrId='',qrSearch='',signedV3=null;
const extraPages=Object.fromEntries(morePages.map(x=>[x[0],true]));
function pct(a,b){return b?Math.round(100*a/b):0}
function countDone(a){return a.filter(x=>x.status==='Selesai').length}
function v3Date(d){return d?dateFmt(d):'Belum ditetapkan'}
function deadlines(){
 const today=dateKey();
 return [...data.agenda.filter(x=>x.status!=='Selesai'&&x.date).map(x=>({name:x.name,date:x.date,kind:'Agenda',pic:x.pic})),...programs().filter(x=>x.status!=='Selesai'&&x.date).map(x=>({name:x.name,date:x.date,kind:'Proker',pic:x.pic})),...programs().filter(x=>x.status!=='Selesai'&&x.end_date&&x.end_date!==x.date).map(x=>({name:'Target selesai: '+x.name,date:x.end_date,kind:'Proker',pic:x.pic})),...data.needs.filter(x=>x.status!=='Siap'&&x.due).map(x=>({name:x.name,date:x.due,kind:'Perlengkapan',pic:x.pic})),...data.loans.filter(x=>!x.returned&&x.due).map(x=>({name:'Kembali: '+itemName(x.itemId),date:x.due,kind:'Peminjaman',pic:x.borrower})),...data.outputs.filter(x=>x.status!=='Selesai'&&x.due).map(x=>({name:x.kind+' · '+x.name,date:x.due,kind:'Luaran',pic:x.pic}))].sort((a,b)=>a.date.localeCompare(b.date)).map(x=>({...x,state:x.date<today?'Tertunda':x.date===today?'Hari ini':'Mendatang'}));
}
function roleCard(){
 const d=currentProfile?.division||'Peserta',admin=currentProfile?.role==='admin';
 const links=admin||['Ketua','Wakil Ketua'].includes(d)?[['program','Program kerja'],['members','Anggota'],['calendar-v3','Kalender'],['print-v3','Laporan']]:d==='Perlengkapan'?[['box','Inventaris'],['loan','Peminjaman'],['clip','Kebutuhan'],['label-v3','Label QR']]:d==='Bendahara'?[['finance','Kas kelompok'],['print-v3','Laporan']]:d==='Sekretaris'?[['agenda','Agenda'],['members','Anggota'],['logs','Absensi'],['storage-v3','Arsip file']]:['PDD / Dokumentasi','Humas'].includes(d)?[['outputs','Luaran'],['storage-v3','Arsip file'],['posts-v3','Publikasi desa']]:[['calendar-v3','Kalender'],['program','Program kerja'],['daily','Monitoring']];
 const ps=programs(),pDone=countDone(ps),oDone=countDone(data.outputs),ready=data.needs.filter(x=>x.status==='Siap').length;
 return '<section class="v3-welcome"><div><p>Ruang kerja '+esc(d)+'</p><h2>Selamat datang, '+esc(currentProfile?.name||'peserta')+'</h2><div class="v3-quick">'+links.map(([p,t])=>btn(t,'go-'+p,'outline')).join('')+'</div></div><div class="v3-ring" style="--done:'+pct(pDone,ps.length)+'%"><strong>'+pct(pDone,ps.length)+'%</strong><small>Proker selesai</small></div></section><div class="section-grid"><section class="panel">'+panelTitle('Progress luaran','Video kegiatan, artikel, dan video unggulan')+progress(oDone,data.outputs.length)+panelTitle('Kesiapan perlengkapan')+progress(ready,data.needs.length)+'</section><section class="panel">'+panelTitle('Pengingat terdekat','Tenggat yang belum selesai',btn('Kalender','go-calendar-v3','outline'))+(deadlines().slice(0,4).map(x=>listRow(x.name,x.kind+' · '+v3Date(x.date),x.state)).join('')||empty('Belum ada tenggat','Tambahkan tanggal kegiatan atau kebutuhan.','calendar'))+'</section></div>';
}
function calendarPage(){
 const [y,m]=monthV3.split('-').map(Number),first=new Date(y,m-1,1),last=new Date(y,m,0).getDate(),offset=(first.getDay()+6)%7,events=deadlines().filter(e=>!v11CalendarKind||e.kind===v11CalendarKind),now=dateKey();
 let cells='';for(let i=0;i<offset;i++)cells+='<div class="cal-empty"></div>';for(let n=1;n<=last;n++){const d=monthV3+'-'+String(n).padStart(2,'0'),items=events.filter(x=>x.date===d);cells+='<div class="cal-day '+(d===now?'cal-today':'')+'"><strong>'+n+'</strong>'+items.slice(0,3).map(x=>'<span title="'+esc(x.name)+'">'+esc(x.name)+'</span>').join('')+(items.length>3?'<small>+'+(items.length-3)+' lainnya</small>':'')+'</div>'}
 return title('Kalender & pengingat','Tanggal agenda, proker, peminjaman, dan luaran yang belum selesai.',btn('Tambah agenda','new-agenda','primary'))+'<div class="v11-filter"><label>Jenis kegiatan <select id="v11-calendar-kind">'+p31Opt('','Semua',v11CalendarKind)+[...new Set(deadlines().map(e=>e.kind))].map(k=>p31Opt(k,k,v11CalendarKind)).join('')+'</select></label></div><section class="panel"><div class="cal-toolbar">'+btn('‹','month-prev','outline')+'<h2>'+new Intl.DateTimeFormat('id-ID',{month:'long',year:'numeric'}).format(first)+'</h2>'+btn('›','month-next','outline')+'</div><div class="calendar-grid">'+['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(x=>'<div class="cal-head">'+x+'</div>').join('')+cells+'</div></section><section class="panel">'+panelTitle('Daftar tenggat','Urut tanggal, termasuk keterlambatan')+(events.map(x=>listRow(x.name,v3Date(x.date)+' · '+x.kind+' · '+(x.pic||'PIC belum diisi'),x.state)).join('')||empty('Tidak ada tenggat','Semua kegiatan belum memiliki tanggal atau sudah selesai.','calendar'))+'</section>';
}
function infoExtra(key){return extrasV3[key]?.error?'<div class="notice">Tidak dapat memuat: '+esc(extrasV3[key].error)+'. Pastikan upgrade_v3.sql sudah dijalankan.</div>':!extrasV3[key]?'<div class="notice">Memuat data…</div>':''}
function checkinPage(){
 const rows=extrasV3.checkin?.rows||[],mine=rows.some(x=>x.day===dateKey()&&x.user_id===currentProfile?.id);
 return title('Absensi digital','Check-in mandiri dengan waktu server WIB; bukan verifikasi lokasi.',(['viewer','dpl'].includes(currentProfile.role)?'':btn(mine?'Sudah check-in':'Check-in hari ini','do-checkin','primary')))+infoExtra('checkin')+'<section class="panel">'+panelTitle('Riwayat check-in','Admin, ketua dan sekretaris dapat melihat seluruh peserta; peserta melihat miliknya.')+table(['Nama','Divisi','Tanggal','Waktu WIB'],rows.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.division)+'</td><td>'+v3Date(x.day)+'</td><td>'+esc(new Date(x.created_at).toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit'}))+'</td></tr>'),empty('Belum ada check-in','Catat kehadiran hari ini.','check'))+'</section>';
}
function storagePage(){
 const list=extrasV3.storage?.rows||[];return title('Arsip file privat','Unggah foto JPG/PNG/WebP atau PDF, maksimal 10 MB per file.')+infoExtra('storage')+(canWrite('documents')?'<section class="panel"><label for="v3-upload">Pilih file (jangan unggah data sensitif warga)</label><input id="v3-upload" type="file" accept="image/jpeg,image/png,image/webp,application/pdf">'+btn('Unggah file','upload-v3','primary')+'</section>':'')+(signedV3?'<section class="panel">Tautan sementara: <a target="_blank" rel="noopener" href="'+esc(signedV3)+'">Buka atau unduh file</a></section>':'')+'<section class="panel">'+panelTitle('Arsip bersama','Hanya akun yang disetujui dapat membaca.')+(list.map(x=>'<div class="list-row"><div><strong>'+esc(x.name.replace(/^[0-9]+-[a-f0-9-]+--/,''))+'</strong><small>'+Math.round((x.metadata?.size||0)/1024)+' KB</small></div><div>'+btn('Buka','file-v3:'+x.name,'outline')+(canWrite('documents')?btn('Hapus','remove-file-v3:'+x.name,'ghost'):'')+'</div></div>').join('')||empty('Belum ada file','Dokumentasi yang diunggah akan muncul di sini.','media'))+'</section>';
}
function labelPage(){
 const needle=qrSearch.toLowerCase().replace(/^kkn67:/,''),items=data.items.filter(x=>!needle||[x.id,x.name].some(v=>String(v).toLowerCase().includes(needle))),item=data.items.find(x=>x.id===qrId);
 let label='';if(item){try{label='<div class="panel qr-print"><div class="qr-square">'+kknQR('KKN67:'+item.id)+'</div><h2>'+esc(item.name)+'</h2><p>KKN 67 · Kelompok 48 · '+esc(item.id)+'</p>'+btn('Cetak label','print-label','primary')+'</div>'}catch(e){label='<div class="notice">'+esc(e.message)+'</div>'}}
 return title('Label QR inventaris','QR berisi kode barang. Pindai dengan kamera pembaca QR, lalu cari kode di sini.')+'<section class="panel"><label for="v3-qr-search">Cari nama barang atau kode QR</label><input id="v3-qr-search" value="'+esc(qrSearch)+'" placeholder="KKN67:...">'+btn('Cari','qr-search','outline')+(items.map(x=>'<div class="list-row"><div><strong>'+esc(x.name)+'</strong><small>'+esc(x.id)+'</small></div>'+btn('Buat label','qr-item:'+x.id,'outline')+'</div>').join('')||empty('Tidak ada barang','Tambahkan inventaris atau ubah pencarian.','box'))+'</section>'+label;
}
function printPage(){
 const p=programs();return title('Laporan cetak','Gunakan dialog cetak browser dan pilih Simpan sebagai PDF.',btn('Cetak / PDF','print-report','primary'))+'<section class="panel report-print"><h2>LAPORAN KEGIATAN KKN 67 – KELOMPOK 48</h2><p>Desa Durian Daun · Kecamatan Suak Tapeh · Kabupaten Banyuasin</p><p>Rekap per '+v3Date(dateKey())+'</p>'+table(['Proker','Jenis','PIC','Tanggal','Status'],p.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.type)+'</td><td>'+esc(x.pic||'—')+'</td><td>'+v3Date(x.date)+'</td><td>'+esc(x.status)+'</td></tr>'),empty('Belum ada kegiatan','Tidak ada proker.'))+'<h2>Rekap perlengkapan</h2>'+table(['Barang','Jumlah','Tersedia','Kondisi'],data.items.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.qty)+' '+esc(x.unit)+'</td><td>'+available(x)+'</td><td>'+esc(x.condition)+'</td></tr>'),empty('Belum ada barang','Tidak ada inventaris.'))+'<h2>Luaran</h2>'+table(['Luaran','Tahap','Status'],data.outputs.map(x=>'<tr><td>'+esc(x.kind)+'</td><td>'+esc(x.name)+'</td><td>'+esc(x.status)+'</td></tr>'),empty('Belum ada luaran','Tidak ada luaran.'))+'</section>';
}
function postsPage(){
 const list=extrasV3.posts?.rows||[];return title('Publikasi desa','Hanya konten berstatus Terbit tampil tanpa login. Jangan masukkan NIM, data kas, absensi, atau data privat.',canWrite('documents')?btn('Buat publikasi','post-v3:new','primary'):'')+infoExtra('posts')+'<section class="panel"><a href="public.html" target="_blank" rel="noopener">Buka halaman publik</a>'+(list.map(x=>'<div class="list-row"><div><strong>'+esc(x.title)+'</strong><small>'+esc(x.category)+' · '+(x.published?'Terbit':'Draf')+'</small></div><div>'+(canWrite('documents')?btn('Edit','post-v3:'+x.id,'outline')+btn('Hapus','del-post-v3:'+x.id,'ghost'):'')+'</div></div>').join('')||empty('Belum ada publikasi','Buat berita kegiatan atau katalog produk desa.','media'))+'</section>';
}
function auditPage(){
 const list=extrasV3.audit?.rows||[];if(currentProfile?.role!=='admin')return title('Riwayat aktivitas','Hanya admin yang dapat membaca audit.');
 return title('Riwayat aktivitas','Audit perubahan bagian data dan akses akun sejak migrasi V3.',btn('Muat ulang','reload-extra','outline'))+infoExtra('audit')+'<section class="panel">'+table(['Waktu WIB','Pengubah','Aksi','Bagian'],list.map(x=>'<tr><td>'+esc(new Date(x.created_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'}))+'</td><td>'+esc(x.actor_name)+'</td><td>'+esc(x.action)+'</td><td>'+esc(x.section)+'</td></tr>'),empty('Belum ada riwayat','Perubahan data akan dicatat di sini.','log'))+'</section>';
}
const extraRenderers={'calendar-v3':calendarPage,'checkin-v3':checkinPage,'storage-v3':storagePage,'label-v3':labelPage,'print-v3':printPage,'posts-v3':postsPage,'audit-v3':auditPage};
const extraKeys={'checkin-v3':'checkin','storage-v3':'storage','posts-v3':'posts','audit-v3':'audit'};
async function loadExtra(key){
 if(extraLoading||!db||!currentProfile?.approved)return; if(key==='audit'&&currentProfile.role!=='admin')return;extraLoading=true;
 try{
  let result;if(key==='checkin')result=await db.from('kkn_checkins').select('*').order('created_at',{ascending:false}).limit(250);
  if(key==='storage')result=await db.storage.from('kkn67-docs').list('arsip',{limit:200,sortBy:{column:'created_at',order:'desc'}});
  if(key==='posts')result=await db.from('kkn_public_posts').select('*').order('created_at',{ascending:false});
  if(key==='audit')result=await db.from('kkn_audit').select('*').order('created_at',{ascending:false}).limit(150);
  if(result.error)throw result.error;extrasV3[key]={rows:result.data||[]};
 }catch(e){extrasV3[key]={error:e.message,rows:[]}}finally{extraLoading=false;if(extraKeys[page])render()}
}
render=function(){
 if(extraPages[page]){
  updateNav();$('content').innerHTML=extraRenderers[page]();const key=extraKeys[page];if(key&&!extrasV3[key]&&!(key==='audit'&&currentProfile?.role!=='admin'))loadExtra(key);
  for(const b of $('content').querySelectorAll('[data-act]')){const s=actionSection(b.dataset.act);if(s&&!canWrite(s))b.disabled=true;}
 }else{priorRenderV3();if(page==='dashboard'&&currentProfile)$('content').insertAdjacentHTML('afterbegin',roleCard())}
};
async function mutateExtra(fn,key){try{const r=await fn();if(r?.error)throw r.error;await loadExtra(key);toast('Perubahan tersimpan.')}catch(e){toast(e.message)}}
act=async function(a){
 if(saving||loading)return;const [b,...parts]=a.split(':'),id=parts.join(':');
 if(b==='month-prev'||b==='month-next'){const [y,m]=monthV3.split('-').map(Number),d=new Date(y,m-1+(b==='month-next'?1:-1),1);monthV3=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');render();return}
 if(b==='reload-extra'){await loadExtra(extraKeys[page]);return}
 if(b==='do-checkin'){await mutateExtra(()=>db.rpc('kkn_checkin'),'checkin');return}
 if(b==='qr-search'){qrSearch=$('v3-qr-search').value;render();return}
 if(b==='qr-item'){qrId=id;render();return}
 if(b==='print-label'||b==='print-report'){document.body.classList.add(b==='print-label'?'print-label-mode':'print-report-mode');window.print();return}
 if(b==='upload-v3'){
  if(!canWrite('documents'))return;const f=$('v3-upload').files[0];
  if(!f)return toast('Pilih file dahulu.');if(f.size>10485760||!['image/jpeg','image/png','image/webp','application/pdf'].includes(f.type))return toast('Jenis file atau ukuran tidak diizinkan.');
  const name=Date.now()+'-'+uid()+'--'+f.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(0,100);
  await mutateExtra(()=>db.storage.from('kkn67-docs').upload('arsip/'+name,f,{contentType:f.type,upsert:false}),'storage');return;
 }
 if(b==='file-v3'){try{const {data,error}=await db.storage.from('kkn67-docs').createSignedUrl('arsip/'+id,60);if(error)throw error;signedV3=data.signedUrl;render()}catch(e){toast(e.message)}return}
 if(b==='remove-file-v3'){if(canWrite('documents')&&confirm('Hapus file privat ini?')){signedV3=null;await mutateExtra(()=>db.storage.from('kkn67-docs').remove(['arsip/'+id]),'storage')}return}
 if(b==='post-v3'){
  if(!canWrite('documents'))return;const p=extrasV3.posts?.rows?.find(x=>x.id===id)||{};
  openForm(id==='new'?'Buat publikasi':'Edit publikasi',[field('title','Judul','text',p.title||''),field('category','Kategori','select',p.category||'Kegiatan',['Kegiatan','Produk unggulan','Pengumuman']),field('body','Isi','textarea',p.body||''),field('link','Tautan HTTPS opsional','url',p.link||'',[],false),field('published','Status publikasi','select',p.published?'yes':'no',[['no','Draf (privat sesama pengelola)'],['yes','Terbit (publik)']])],async v=>{
   const r={title:v.title.trim(),category:v.category,body:v.body.trim(),link:v.link||'',published:v.published==='yes'};if(r.link&&!r.link.startsWith('https://'))throw Error('Gunakan tautan https.');
   if(r.published&&!confirm('Publikasikan informasi ini untuk semua pengunjung internet?'))return false;
   const result=id==='new'?await db.from('kkn_public_posts').insert(r):await db.from('kkn_public_posts').update(r).eq('id',id);if(result.error)throw result.error;await loadExtra('posts');toast('Publikasi disimpan.');
  });return;
 }
 if(b==='del-post-v3'){if(canWrite('documents')&&confirm('Hapus publikasi ini?'))await mutateExtra(()=>db.from('kkn_public_posts').delete().eq('id',id),'posts');return}
 return priorActV3(a);
};
window.addEventListener('afterprint',()=>document.body.classList.remove('print-report-mode','print-label-mode'));
function setTheme(mode){document.documentElement.dataset.theme=mode;try{localStorage.setItem('kkn-theme',mode)}catch{}}
try{setTheme(localStorage.getItem('kkn-theme')||'light')}catch{}
$('theme-toggle').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');

const priorGoV3=go;go=function(p){if(extraKeys[p]){delete extrasV3[extraKeys[p]];signedV3=null}return priorGoV3(p)};
