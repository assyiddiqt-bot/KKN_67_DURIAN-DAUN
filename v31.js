"use strict";
// Program workspace V3.1: original IDs are retained for all linked records.
const p31Statuses=['Belum','Proses','Selesai','Tertunda','Batal'];
const p31Types=['Individu','Kelompok','Tambahan'];
const p31State={query:'',type:'',status:'',scope:'all',archive:'active',sort:'order'};
let p31Owners=null,p31Hist=null,p31Busy=false,p31HistoryOpen=false;
const p31All=()=>data.programs.filter(x=>x.type!=='Luaran'&&!['v','a','u'].includes(x.id));
const p31Lead=()=>!!currentProfile?.approved&&!['viewer','dpl'].includes(currentProfile.role)&&(currentProfile.role==='admin'||['Ketua','Wakil Ketua'].includes(currentProfile.division));
const p31Edit=p=>!!p&&!!currentProfile?.approved&&!['viewer','dpl'].includes(currentProfile.role)&&(p31Lead()||(!p.archived&&p.owner_id===currentProfile.id));
const p31Date=v=>v?dateFmt(v):'Belum terjadwal';
const p31Count=n=>new Intl.NumberFormat('id-ID').format(n);
const p31Money=n=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(n||0));
function p31Filter(){
 const q=p31State.query.toLowerCase().trim(),all=p31All(),rank=new Map(all.map((x,i)=>[x.id,i]));
 return all.filter(p=>(p31State.archive==='archived'?!!p.archived:!p.archived)&&(!p31State.type||p.type===p31State.type)&&(!p31State.status||p.status===p31State.status)&&(p31State.scope!=='mine'||p.owner_id===currentProfile?.id)&&(!q||[p.name,p.pic,p.required,p.location,p.division].some(v=>String(v||'').toLowerCase().includes(q))))
 .sort((a,b)=>p31State.sort==='name'?a.name.localeCompare(b.name,'id'):p31State.sort==='date'?(a.date||'9999').localeCompare(b.date||'9999'):(Number.isFinite(a.sort_order)?a.sort_order:rank.get(a.id))-(Number.isFinite(b.sort_order)?b.sort_order:rank.get(b.id)));
}
function p31Opt(value,label,current){return '<option value="'+esc(value)+'" '+(value===current?'selected':'')+'>'+esc(label)+'</option>'}
function p31DeleteOK(p){return p.status==='Belum'&&!p.link&&!p.notes&&!data.needs.some(x=>x.program===p.id)&&!data.daily.some(x=>x.program===p.id)}
function p31Badge(s){const cls=({'Selesai':'done','Proses':'working','Tertunda':'late','Batal':'cancel'})[s]||'waiting';return '<span class="p31-badge '+cls+'"><i></i>'+esc(s||'Belum')+'</span>'}
function p31Card(p){
 const id=esc(p.id),can=p31Edit(p),lead=p31Lead(),arch=!!p.archived;
 let actions=btn('Detail','p31-detail:'+id,'outline');
 if(can&&!arch)actions+=btn('Edit / rename','p31-edit:'+id,'outline')+btn('Duplikat','p31-copy:'+id,'ghost');
 if(lead)actions+=arch?btn('Pulihkan','p31-restore:'+id,'outline'):btn('Arsipkan','p31-archive:'+id,'ghost');
 if(lead&&p31DeleteOK(p))actions+=btn('Hapus','p31-delete:'+id,'danger p31-danger');
 if(lead&&!arch&&p31State.sort==='order')actions+=btn('↑','p31-up:'+id,'ghost')+btn('↓','p31-down:'+id,'ghost');
 const initials=(p.pic||'—').trim().split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase();
 return '<article class="p31-program"><div class="p31-program-head"><div class="p31-chip">'+esc(p.type||'Individu')+'</div>'+p31Badge(arch?'Arsip':p.status)+'</div><h3>'+esc(p.name)+'</h3><p class="p31-category">'+esc(p.required||'Kategori wajib belum ditentukan')+'</p><div class="p31-meta"><span class="p31-person"><i>'+esc(initials)+'</i><span>'+esc(p.pic||'PIC belum ditentukan')+'</span></span><span>'+icon('calendar')+' '+p31Date(p.date)+'</span><span>'+icon('box')+' '+esc(p.location||'Lokasi belum diisi')+'</span></div><div class="p31-actions">'+actions+'</div></article>';
}
function p31List(){const filtered=p31Filter();return '<div class="p31-list-head"><span>'+filtered.length+' kegiatan ditampilkan</span><span>'+ (p31State.archive==='archived'?'Arsip tidak dihitung dalam progres aktif.':'')+'</span></div><div class="p31-program-grid">'+(filtered.length?filtered.map(p31Card).join(''):'<div class="panel p31-empty">'+empty('Tidak ada kegiatan','Ubah filter atau tambahkan program kerja baru.','program')+'</div>')+'</div>'}
function p31History(){
 if(!p31HistoryOpen)return '';
 if(!p31Hist)return '<section class="panel">Memuat riwayat perubahan…</section>';
 if(p31Hist.error)return '<section class="panel notice">'+esc(p31Hist.error)+' — pastikan upgrade_v31.sql telah dijalankan.</section>';
 return '<section class="panel p31-history">'+panelTitle('Riwayat perubahan','Perubahan sejak upgrade V3.1')+table(['Waktu WIB','Kegiatan','Pengubah','Aksi','Perubahan'],p31Hist.rows.map(x=>'<tr><td>'+esc(new Date(x.changed_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'}))+'</td><td>'+esc(x.program_name)+'</td><td>'+esc(x.actor_name)+'</td><td>'+esc(x.action)+'</td><td>'+esc([x.before_name&&x.before_name!==x.program_name?x.before_name+' → '+x.program_name:'',x.before_status&&x.before_status!==x.after_status?x.before_status+' → '+(x.after_status||'—'):''].filter(Boolean).join(' · ')||'—')+'</td></tr>'),empty('Belum ada perubahan','Riwayat akan muncul setelah penyimpanan.','log'))+'</section>';
}
function p31Page(){
 const all=p31All(),active=all.filter(p=>!p.archived),done=active.filter(p=>p.status==='Selesai').length,working=active.filter(p=>p.status==='Proses').length;
 const stat=(label,n,colour)=>'<div class="p31-stat '+colour+'"><small>'+label+'</small><strong>'+p31Count(n)+'</strong></div>';
 return title('Program kerja','Kelola kegiatan, PIC, jadwal, dan progres dari satu halaman.',currentProfile?.approved&&!['viewer','dpl'].includes(currentProfile.role)?btn('Tambah kegiatan','p31-new','primary','plus'):'')+'<div class="p31-stats">'+stat('Proker aktif',active.length,'')+stat('Dalam proses',working,'blue')+stat('Selesai',done,'green')+stat('Diarsipkan',all.length-active.length,'muted')+'</div><div class="p31-controls"><div class="p31-toggle"><button data-act="p31-active" class="'+(p31State.archive==='active'?'selected':'')+'">Aktif</button><button data-act="p31-archived" class="'+(p31State.archive==='archived'?'selected':'')+'">Arsip</button></div><div class="p31-search">'+icon('program')+'<input id="p31-query" aria-label="Cari proker" placeholder="Cari nama kegiatan, PIC, lokasi…" value="'+esc(p31State.query)+'"></div><select id="p31-type" aria-label="Jenis">'+p31Opt('','Semua jenis',p31State.type)+p31Types.map(s=>p31Opt(s,s,p31State.type)).join('')+'</select><select id="p31-status" aria-label="Status">'+p31Opt('','Semua status',p31State.status)+p31Statuses.map(s=>p31Opt(s,s,p31State.status)).join('')+'</select><select id="p31-scope" aria-label="Kepemilikan">'+p31Opt('all','Semua PIC',p31State.scope)+p31Opt('mine','Proker saya',p31State.scope)+'</select><select id="p31-sort" aria-label="Urutkan">'+p31Opt('order','Urutan manual',p31State.sort)+p31Opt('name','Nama A–Z',p31State.sort)+p31Opt('date','Tanggal',p31State.sort)+'</select></div><div id="p31-list">'+p31List()+'</div><section class="panel p31-required">'+panelTitle('Cakupan 9 program wajib','Kategori terkait diisi pada detail kegiatan.')+'<div class="mandatory-grid">'+requiredPrograms.map(r=>'<div class="mandatory-row">'+esc(r)+p31Badge(active.some(x=>x.required===r&&x.status==='Selesai')?'Selesai':active.some(x=>x.required===r)?'Proses':'Belum')+'</div>').join('')+'</div></section><div class="p31-footer-actions">'+btn(p31HistoryOpen?'Tutup riwayat':'Riwayat perubahan','p31-history','outline')+btn('Ekspor CSV','full-export:program','outline','download')+'</div>'+p31History();
}
async function p31LoadOwners(){if(p31Owners)return p31Owners;const {data:rows,error}=await db.rpc('kkn_program_owners');if(error)throw Error('Daftar PIC belum tersedia. Jalankan upgrade_v31.sql.');p31Owners=rows||[];return p31Owners}
async function p31LoadHistory(){p31Hist=null;render();try{const {data:rows,error}=await db.from('kkn_program_history').select('*').order('changed_at',{ascending:false}).limit(100);if(error)throw error;p31Hist={rows:rows||[]}}catch(e){p31Hist={error:e.message}}if(page==='program')render()}
function p31Detail(p){
 const vals=[['Jenis',p.type],['Kategori wajib',p.required],['PIC',p.pic],['Divisi',p.division],['Jadwal',p.date?p31Date(p.date)+(p.end_date?' – '+p31Date(p.end_date):''):''],['Lokasi',p.location],['Sasaran',p.target],['Target peserta',p.participants],['Estimasi anggaran',p.budget?p31Money(p.budget):''],['Tujuan',p.purpose],['Indikator keberhasilan',p.indicator],['Catatan hasil',p.notes]];
 $('modal-title').textContent=p.name;$('fields').innerHTML='<div class="p31-detail">'+vals.map(([k,v])=>'<div><small>'+esc(k)+'</small><p>'+esc(v||'—')+'</p></div>').join('')+'<div><small>Dokumentasi</small><p>'+safeLink(p.link)+'</p></div></div>';$('fields').classList.add('p31-readonly');$('error').textContent='';submitAction=()=>true;$('modal').showModal();$('form').querySelector('button[type=submit]').textContent='Tutup';
}
function p31ResetModal(){ $('fields').classList.remove('p31-readonly','p31-form');$('form').querySelector('button[type=submit]').textContent='Simpan'}
$('modal').addEventListener('close',p31ResetModal);
async function p31Form(p=null,duplicate=false){
 if(!currentProfile?.approved||['viewer','dpl'].includes(currentProfile.role)||p&&!p31Edit(p)){toast('Tidak memiliki hak edit.');return}
 try{
  const owners=await p31LoadOwners(),lead=p31Lead(),original=p||{},copying=!!duplicate;
  const isNew=!p||copying;
  const choices=[['','Belum ditetapkan'],...owners.map(x=>[x.id,x.name+' · '+x.division])];
  if(original.owner_id&&!owners.some(x=>x.id===original.owner_id))choices.push([original.owner_id,(original.pic||'PIC lama')+' (akun nonaktif)']);
  const f=(n,l,t='text',d='',opts=[],req=false)=>field(n,l,t,original[n]??d,opts,req);
  const name=copying?original.name+' (Salinan)':original.name||'';
  const fs=[field('name','Nama kegiatan','text',name,[],true),f('type','Jenis','select','Individu',p31Types,true),f('required','Kategori program wajib','select','',['',...requiredPrograms]),...(lead?[field('owner_id','PIC / akun peserta','select',original.owner_id??(isNew?currentProfile.id:''),choices),f('pic','Nama PIC (opsional, jika belum punya akun)')]:[]),f('division','Divisi','select',currentProfile.division,['',...divs]),f('date','Tanggal mulai','date',''),f('end_date','Tanggal selesai','date',''),f('location','Lokasi'),field('status','Status','select',copying?'Belum':original.status||'Belum',p31Statuses,true),f('participants','Target peserta (orang)','number',''),f('budget','Estimasi anggaran (Rp)','number',''),f('target','Sasaran'),f('purpose','Tujuan','textarea'),f('indicator','Indikator keberhasilan','textarea'),field('link','Tautan dokumentasi / bukti','url',copying?'':original.link||'',[],false),field('notes','Catatan hasil','textarea',copying?'':original.notes||'',[],false)];
  openForm(copying?'Duplikat kegiatan':isNew?'Tambah kegiatan':'Edit / rename kegiatan',fs,async v=>{
    v.name=v.name.trim();if(!v.name||v.name.length>200)throw Error('Nama kegiatan harus 1–200 karakter.');
    if(v.date&&v.end_date&&v.end_date<v.date)throw Error('Tanggal selesai tidak boleh sebelum tanggal mulai.');
    if(v.link&&!['http:','https:'].includes(new URL(v.link).protocol))throw Error('Gunakan tautan http atau https.');
    for(const k of ['budget','participants']){if(v[k]!==''&&(!Number.isSafeInteger(Number(v[k]))||Number(v[k])<0))throw Error('Jumlah harus bilangan bulat nonnegatif.');v[k]=v[k]===''?'':Number(v[k]);}
    if(!lead){v.owner_id=currentProfile.id;v.pic=currentProfile.name;}else{const owner=owners.find(x=>x.id===v.owner_id);if(owner)v.pic=owner.name;else if(v.owner_id&&v.owner_id===original.owner_id&&original.pic)v.pic=original.pic;else v.pic=v.pic?.trim()||'';}
    const rec={...(isNew?{}:original),...v,id:isNew?uid():original.id,archived:false};
    if(isNew){rec.sort_order=p31All().reduce((a,x,i)=>Math.max(a,Number.isFinite(x.sort_order)?x.sort_order:i),-1)+1; data.programs.push(rec);}else data.programs=data.programs.map(x=>x.id===rec.id?rec:x);
    if(!await save())return false;p31Hist=null;p31HistoryOpen=false;render();toast('Kegiatan berhasil disimpan.');
  });
  $('fields').classList.add('p31-form');
 }catch(e){toast(e.message)}
}
const before31Render=render,before31Act=act;
render=function(){if(page==='program'){updateNav();$('content').innerHTML=p31Page();}else before31Render()};
$('content').addEventListener('input',e=>{if(e.target.id==='p31-query'){p31State.query=e.target.value;$('p31-list').innerHTML=p31List()}});
$('content').addEventListener('change',e=>{const k=({'p31-type':'type','p31-status':'status','p31-scope':'scope','p31-sort':'sort'})[e.target.id];if(k){p31State[k]=e.target.value;$('p31-list').innerHTML=p31List()}});
act=async function(a){
 if(!a.startsWith('p31-')&&a!=='new-program'&&!a.startsWith('edit-program:')&&!a.startsWith('delete-program:')&&a!=='programs')return before31Act(a);
 if(saving||loading||p31Busy)return;p31Busy=true;
 try{
 if(a==='new-program'||a==='p31-new')return await p31Form();
 if(a==='programs'){go('program');return}
 const [b,id]=a.split(':'),p=data.programs.find(x=>x.id===id);
 if(b==='p31-active'||b==='p31-archived'){p31State.archive=b==='p31-active'?'active':'archived';render();return}
 if(b==='p31-history'){p31HistoryOpen=!p31HistoryOpen;if(p31HistoryOpen)await p31LoadHistory();else render();return}
 if(!p)return;
 if(b==='p31-detail'){p31Detail(p);return}
 if(b==='p31-edit'||b==='edit-program')return await p31Form(p);
 if(b==='p31-copy')return await p31Form(p,true);
 if(!p31Lead())return toast('Hanya admin, ketua, atau wakil ketua dapat melakukan tindakan ini.');
 if(b==='p31-archive'||b==='p31-restore'){
  if(b==='p31-archive'&&!confirm('Arsipkan kegiatan ini? Data, bukti, dan monitoring sebelumnya tetap tersimpan.'))return;
  data.programs=data.programs.map(x=>x.id===p.id?{...x,archived:b==='p31-archive'}:x);
 }else if(b==='p31-delete'||b==='delete-program'){
  if(!p31DeleteOK(p))return toast('Kegiatan memiliki riwayat. Gunakan Arsipkan.');
  if(!confirm('Hapus permanen kegiatan kosong ini?'))return;
  data.programs=data.programs.filter(x=>x.id!==p.id);
 }else if(b==='p31-up'||b==='p31-down'){
  const ordered=p31All().filter(x=>!x.archived).slice().sort((a,b)=>(a.sort_order??data.programs.indexOf(a))-(b.sort_order??data.programs.indexOf(b)));
  const i=ordered.findIndex(x=>x.id===p.id),j=i+(b==='p31-up'?-1:1);if(j<0||j>=ordered.length)return;[ordered[i],ordered[j]]=[ordered[j],ordered[i]];
  const ranks=new Map(ordered.map((x,i)=>[x.id,i]));data.programs=data.programs.map(x=>ranks.has(x.id)?{...x,sort_order:ranks.get(x.id)}:x);
 }else return;
 if(await save()){p31Hist=null;p31HistoryOpen=false;render();toast('Perubahan kegiatan tersimpan.')}
 }catch(e){toast(e.message)}finally{p31Busy=false}
};
