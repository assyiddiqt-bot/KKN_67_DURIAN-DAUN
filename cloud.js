"use strict";
const db=window.kknClient;
let currentProfile=null, baseline=null, versions={}, saving=false, loading=false, accounts=[];
const sections=['items','needs','loans','checks','programs','agenda','finance','logs','attendance','documents','members','outputs','daily'];
const copy=x=>JSON.parse(JSON.stringify(x));
const sectionFor={...maps,item:'items',need:'needs',loan:'loans',check:'checks'};
function canWrite(s){
 if(!currentProfile?.approved||['viewer','dpl'].includes(currentProfile.role))return false;
 const {role,division}=currentProfile;
 return role==='admin'||['Ketua','Wakil Ketua'].includes(division)||['programs','daily','logs'].includes(s)||
 (division==='Perlengkapan'&&['items','needs','loans','checks'].includes(s))||
 (division==='Bendahara'&&s==='finance')||(division==='Sekretaris'&&['members','agenda','attendance','documents'].includes(s))||
 (['Humas','PDD / Dokumentasi'].includes(division)&&['outputs','documents','agenda'].includes(s))||
 (['Konsumsi','Acara'].includes(division)&&s==='agenda');
}
async function getProfile(userId){
 const {data:p,error}=await db.from('kkn_profiles').select('*').eq('id',userId).single();
 if(error)throw error;if(!p.approved)throw Error('Akun belum disetujui atau akses telah dicabut.');return p;
}
async function loadData(){
 const {data:rows,error}=await db.from('kkn_sections').select('section,payload,version');
 if(error)throw error;
 if(!rows||!sections.every(s=>rows.some(r=>r.section===s)))throw Error('Database belum siap atau akses dicabut.');
 const next={};for(const row of rows){next[row.section]=row.payload;versions[row.section]=row.version}
 data=normalizeGroup(next);baseline=copy(data);
}
save=async function(){
 if(saving||loading||!baseline){toast('Sinkronisasi berlangsung. Coba lagi.');if(baseline)data=copy(baseline);return false;}
 const changes=sections.filter(s=>JSON.stringify(data[s])!==JSON.stringify(baseline[s])).map(s=>({section:s,expected_version:versions[s],data:data[s]}));
 if(!changes.length)return true;
 saving=true;document.body.classList.add('saving');
 try{
  const {error}=await db.rpc('kkn_save_sections',{changes});
  if(error)throw error;
  try{await loadData()}catch(e){baseline=copy(data);for(const c of changes)versions[c.section]=Number(c.expected_version)+1;toast('Data tersimpan. Sinkronkan ulang saat koneksi tersedia.')}
  return true;
 }catch(e){try{await loadData()}catch(err){data=copy(baseline)}render();toast('Gagal menyimpan: '+e.message);return false}
 finally{saving=false;document.body.classList.remove('saving')}
};
async function loadAccounts(){
 if(currentProfile?.role!=='admin')return;
 const {data:rows,error}=await db.from('kkn_profiles').select('*').order('approved',{ascending:true}).order('name');
 if(error)throw error;accounts=rows;
}
function accessPage(){
 return title('Persetujuan akun','Verifikasi identitas, tetapkan divisi, dan aktifkan akses peserta.',btn('Muat ulang','refresh-accounts','outline'))+
 '<div class="account-grid">'+(accounts.length?accounts.map(p=>'<div class="panel"><div class="list-row"><div><strong>'+esc(p.name||p.nim)+'</strong><small>'+'NIM '+esc(p.nim||'—')+' · '+esc(p.major||'—')+'</small><small>Usulan: '+esc(p.requested_division)+' · Akses: '+esc(p.role)+' / '+esc(p.division)+'</small></div>'+tag(p.approved?'Disetujui':'Menunggu')+'</div>'+btn('Kelola akses','manage-account:'+p.id,'outline')+'</div>').join(''):'<div class="panel">Belum ada akun.</div>')+'</div>';
}
const baseRender=render,baseAct=act;
function actionSection(a){
 const [b]=a.split(':');if(b==='return')return 'loans';if(b==='standard')return 'checks';if(b==='programs')return 'programs';
 for(const prefix of ['new-','edit-','delete-'])if(b.startsWith(prefix))return sectionFor[b.slice(prefix.length)];
 return null;
}
render=function(){
 if(page==='access'&&currentProfile?.role==='admin'){updateNav();$('content').innerHTML=accessPage()}
 else{if(page==='access')page='dashboard';baseRender()}
 for(const b of $('content').querySelectorAll('[data-act]')){
  const a=b.dataset.act,s=actionSection(a);
  if((s&&!canWrite(s))||(a==='import'&&currentProfile?.role!=='admin')){b.disabled=true;b.title='Tidak memiliki hak edit pada bagian ini';}
 }
 for(const b of $('content').querySelectorAll('[data-check]'))b.disabled=!canWrite('checks');
 for(const b of $('content').querySelectorAll('[data-daily],[data-daily-note]'))b.disabled=!canWrite('daily');
};
act=async function(a){
 if(saving||loading)return;
 const s=actionSection(a);
 if(s&&!canWrite(s))return toast('Divisi tidak memiliki hak edit.');
 if(a==='import'&&currentProfile?.role!=='admin')return toast('Impor hanya untuk admin.');
 if(a==='refresh-accounts'){try{await loadAccounts();render()}catch(e){toast(e.message)}return}
 if(a.startsWith('manage-account:')){
  if(currentProfile?.role!=='admin')return;
  const p=accounts.find(x=>x.id===a.split(':')[1]);if(!p)return;
  openForm('Kelola akses '+p.name,[
   field('approved','Status','select',p.approved?'yes':'no',[['yes','Disetujui'],['no','Belum disetujui / dicabut']]),
   field('division','Divisi resmi','select',p.approved?p.division:KKN_DIVISIONS.includes(p.requested_division)?p.requested_division:'Lainnya',KKN_DIVISIONS),
   field('role','Peran','select',p.role,[['member','Peserta'],['admin','Admin'],['viewer','Pengamat (baca saja)'],['dpl','DPL (persetujuan akademik)']])
  ],async v=>{
   const {error}=await db.rpc('kkn_manage_member',{p_user_id:p.id,p_approved:v.approved==='yes',p_division:v.division,p_role:v.role});
   if(error)throw error;await loadAccounts();await loadData();render();toast('Akses peserta diperbarui.');
  });return;
 }
 return baseAct(a);
};
const importOld=$('import-file').onchange;
$('import-file').onchange=e=>{if(currentProfile?.role==='admin')return importOld(e);e.target.value='';toast('Impor hanya untuk admin.')};
